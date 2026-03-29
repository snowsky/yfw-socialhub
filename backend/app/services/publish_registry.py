from app.models import Platform
from app.services.publishers.base import PlatformPublisher
from app.services.publishers.facebook import FacebookPublisher
from app.services.publishers.linkedin import LinkedInPublisher
from app.services.publishers.reddit import RedditPublisher


def get_publisher(platform: Platform) -> PlatformPublisher:
    if platform == Platform.REDDIT:
        return RedditPublisher()
    if platform == Platform.FACEBOOK:
        return FacebookPublisher()
    if platform == Platform.LINKEDIN:
        return LinkedInPublisher()
    raise NotImplementedError(f"No publisher configured for platform: {platform.value}")
