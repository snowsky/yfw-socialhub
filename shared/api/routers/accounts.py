from datetime import datetime, timedelta, timezone
import json
import os
import secrets

import httpx
from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi.responses import HTMLResponse, RedirectResponse
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Platform
from ..schemas import ConnectedAccountResponse
from ..services.publish_registry import get_publisher
from ..services.token_crypto import encrypt_token
from .. import crud as crud

accounts_router = APIRouter(prefix='/accounts', tags=['accounts'])
router = accounts_router  # alias used by route decorators below

OWNER_KEY = 'local-user'
REDDIT_ME_URL = 'https://oauth.reddit.com/api/v1/me'
FACEBOOK_ME_URL = 'https://graph.facebook.com/v22.0/me'
FACEBOOK_PAGES_URL = 'https://graph.facebook.com/v22.0/me/accounts'
LINKEDIN_USERINFO_URL = 'https://api.linkedin.com/v2/userinfo'


def is_popup_state(state: str | None) -> bool:
    return bool(state and state.startswith('popup:'))


def popup_response(frontend_url: str, *, connected: str | None = None, error: str | None = None) -> HTMLResponse:
    payload = {
        'source': 'socialhub-oauth',
        'connected': connected,
        'error': error,
    }
    target_origin = frontend_url.rstrip('/')
    message = 'Connection complete. You can close this window.' if not error else 'Connection failed. You can close this window.'
    html = f"""<!doctype html>
<html>
  <head>
    <meta charset=\"utf-8\" />
    <title>SocialHub OAuth</title>
  </head>
  <body style=\"font-family: sans-serif; padding: 24px;\">
    <p>{message}</p>
    <script>
      (function() {{
        var payload = {json.dumps(payload)};
        if (window.opener && !window.opener.closed) {{
          window.opener.postMessage(payload, {json.dumps(target_origin)});
        }}
        window.close();
      }})();
    </script>
  </body>
</html>"""
    return HTMLResponse(content=html)


@router.get('', response_model=list[ConnectedAccountResponse])
def list_accounts(db: Session = Depends(get_db)):
    return crud.list_connected_accounts(db, OWNER_KEY)


@router.get('/{platform}/connect')
def connect_account(platform: Platform, popup: bool = Query(False)):
    publisher = get_publisher(platform)
    token = secrets.token_urlsafe(24)
    state = f'popup:{token}' if popup else token
    authorization_url = publisher.get_authorization_url(state)
    return RedirectResponse(url=authorization_url, status_code=302)


@router.get('/{platform}/callback')
def oauth_callback(
    platform: Platform,
    code: str | None = Query(None),
    error: str | None = Query(None),
    state: str | None = Query(None),
    db: Session = Depends(get_db),
):
    frontend_url = os.getenv('APP_BASE_URL', 'http://localhost:5173')
    popup = is_popup_state(state)

    if error:
        if popup:
            return popup_response(frontend_url, error=error)
        return RedirectResponse(url=f'{frontend_url}/accounts?error={error}', status_code=302)
    if not code:
        raise HTTPException(status_code=400, detail='Missing OAuth code')

    publisher = get_publisher(platform)

    try:
        # These are now sync calls
        token_data = publisher.exchange_code(code)

        access_token = token_data.get('access_token')
        if not access_token:
            raise HTTPException(status_code=400, detail='No access token received')

        refresh_token = token_data.get('refresh_token')
        expires_in = token_data.get('expires_in')
        scopes_raw = token_data.get('scope') or ''
        scopes = scopes_raw.split() if isinstance(scopes_raw, str) else []
        token_expires_at = None
        if isinstance(expires_in, int):
            token_expires_at = datetime.now(timezone.utc) + timedelta(seconds=expires_in)

        account_label = platform.value
        metadata_json = {}
        stored_access_token = access_token

        with httpx.Client(timeout=20.0) as client:
            if platform == Platform.REDDIT:
                me_response = client.get(
                    REDDIT_ME_URL,
                    headers={
                        'Authorization': f'Bearer {access_token}',
                        'User-Agent': 'yfw-socialhub/1.0',
                    },
                )
                me_response.raise_for_status()
                me_data = me_response.json()
                account_label = me_data.get('name') or 'Reddit account'
                metadata_json = {
                    'reddit_username': me_data.get('name'),
                    'oauth_scope': scopes,
                }

            if platform == Platform.FACEBOOK:
                me_response = client.get(
                    FACEBOOK_ME_URL,
                    params={
                        'fields': 'id,name',
                        'access_token': access_token,
                    },
                )
                me_response.raise_for_status()
                me_data = me_response.json()

                pages_response = client.get(
                    FACEBOOK_PAGES_URL,
                    params={
                        'fields': 'id,name,access_token,tasks',
                        'access_token': access_token,
                    },
                )
                pages_response.raise_for_status()
                pages_data = pages_response.json().get('data', [])

                eligible_pages = [
                    page for page in pages_data
                    if 'CREATE_CONTENT' in (page.get('tasks') or []) or 'MODERATE' in (page.get('tasks') or [])
                ]
                if not eligible_pages:
                    if popup:
                        return popup_response(frontend_url, error='no_facebook_pages_found')
                    return RedirectResponse(url=f'{frontend_url}/accounts?error=no_facebook_pages_found', status_code=302)

                selected_page = eligible_pages[0]
                page_access_token = selected_page.get('access_token')
                if not page_access_token:
                    if popup:
                        return popup_response(frontend_url, error='facebook_page_token_missing')
                    return RedirectResponse(url=f'{frontend_url}/accounts?error=facebook_page_token_missing', status_code=302)

                account_label = selected_page.get('name') or 'Facebook Page'
                metadata_json = {
                    'facebook_user_id': me_data.get('id'),
                    'facebook_user_name': me_data.get('name'),
                    'facebook_page_id': selected_page.get('id'),
                    'facebook_page_name': selected_page.get('name'),
                    'facebook_page_tasks': selected_page.get('tasks', []),
                    'oauth_scope': scopes,
                }
                stored_access_token = page_access_token
                refresh_token = None

            if platform == Platform.LINKEDIN:
                userinfo_response = client.get(
                    LINKEDIN_USERINFO_URL,
                    headers={
                        'Authorization': f'Bearer {access_token}',
                    },
                )
                userinfo_response.raise_for_status()
                userinfo = userinfo_response.json()

                member_id = userinfo.get('sub')
                if not member_id:
                    if popup:
                        return popup_response(frontend_url, error='linkedin_member_id_missing')
                    return RedirectResponse(url=f'{frontend_url}/accounts?error=linkedin_member_id_missing', status_code=302)

                account_label = userinfo.get('name') or 'LinkedIn member'
                metadata_json = {
                    'linkedin_member_id': member_id,
                    'linkedin_name': userinfo.get('name'),
                    'linkedin_given_name': userinfo.get('given_name'),
                    'linkedin_family_name': userinfo.get('family_name'),
                    'linkedin_picture': userinfo.get('picture'),
                    'linkedin_email': userinfo.get('email'),
                    'oauth_scope': scopes,
                }

        crud.create_connected_account(
            db,
            owner_key=OWNER_KEY,
            platform=platform,
            account_label=account_label,
            access_token_encrypted=encrypt_token(stored_access_token),
            refresh_token_encrypted=encrypt_token(refresh_token) if refresh_token else None,
            token_expires_at=token_expires_at,
            scopes=scopes,
            metadata_json=metadata_json,
        )
    except HTTPException:
        raise
    except Exception:
        import traceback
        traceback.print_exc()
        error_code = f'{platform.value}_oauth_failed'
        if popup:
            return popup_response(frontend_url, error=error_code)
        return RedirectResponse(url=f'{frontend_url}/accounts?error={error_code}', status_code=302)

    if popup:
        return popup_response(frontend_url, connected=platform.value)
    return RedirectResponse(url=f'{frontend_url}/accounts?connected={platform.value}', status_code=302)


@router.delete('/{account_id}', status_code=204)
def remove_account(account_id: int, db: Session = Depends(get_db)):
    account = crud.get_connected_account(db, account_id, OWNER_KEY)
    if not account:
        raise HTTPException(status_code=404, detail='Connected account not found')
    crud.delete_connected_account(db, account)
