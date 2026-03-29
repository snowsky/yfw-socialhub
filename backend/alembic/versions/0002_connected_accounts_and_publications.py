"""connected accounts and publications

Revision ID: 0002
Revises: 0001
Create Date: 2026-03-28 00:00:00.000000
"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

revision = "0002"
down_revision = "0001"
branch_labels = None
depends_on = None


def upgrade() -> None:
    platform_enum = postgresql.ENUM(
        "reddit", "linkedin", "hacker_news", "lobsters", "dev_to",
        "twitter_x", "instagram", "facebook", "tiktok", "custom",
        name="platform",
        create_type=False,
    )
    publication_status_enum = postgresql.ENUM(
        "pending", "publishing", "published", "failed",
        name="publicationstatus",
        create_type=False,
    )
    publication_status_enum.create(op.get_bind(), checkfirst=True)

    op.create_table(
        "connected_accounts",
        sa.Column("id", sa.Integer(), autoincrement=True, nullable=False),
        sa.Column("owner_key", sa.String(length=100), nullable=False),
        sa.Column("platform", platform_enum, nullable=False),
        sa.Column("account_label", sa.String(length=255), nullable=False),
        sa.Column("access_token_encrypted", sa.Text(), nullable=False),
        sa.Column("refresh_token_encrypted", sa.Text(), nullable=True),
        sa.Column("token_expires_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("scopes", postgresql.ARRAY(sa.String()), nullable=False, server_default="{}"),
        sa.Column("metadata_json", postgresql.JSONB(astext_type=sa.Text()), nullable=False, server_default=sa.text("'{}'::jsonb")),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_connected_accounts_id", "connected_accounts", ["id"])
    op.create_index("ix_connected_accounts_owner_key", "connected_accounts", ["owner_key"])
    op.create_index("ix_connected_accounts_platform", "connected_accounts", ["platform"])

    op.create_table(
        "post_publications",
        sa.Column("id", sa.Integer(), autoincrement=True, nullable=False),
        sa.Column("post_id", sa.Integer(), nullable=False),
        sa.Column("connected_account_id", sa.Integer(), nullable=False),
        sa.Column("status", publication_status_enum, nullable=False, server_default="pending"),
        sa.Column("remote_post_id", sa.String(length=255), nullable=True),
        sa.Column("remote_url", sa.String(length=2000), nullable=True),
        sa.Column("error_message", sa.Text(), nullable=True),
        sa.Column("request_payload", postgresql.JSONB(astext_type=sa.Text()), nullable=True),
        sa.Column("response_payload", postgresql.JSONB(astext_type=sa.Text()), nullable=True),
        sa.Column("published_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.ForeignKeyConstraint(["connected_account_id"], ["connected_accounts.id"], ondelete="CASCADE"),
        sa.ForeignKeyConstraint(["post_id"], ["posts.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_post_publications_id", "post_publications", ["id"])
    op.create_index("ix_post_publications_post_id", "post_publications", ["post_id"])
    op.create_index("ix_post_publications_connected_account_id", "post_publications", ["connected_account_id"])
    op.create_index("ix_post_publications_status", "post_publications", ["status"])


def downgrade() -> None:
    op.drop_table("post_publications")
    op.drop_table("connected_accounts")
    op.execute("DROP TYPE IF EXISTS publicationstatus")
