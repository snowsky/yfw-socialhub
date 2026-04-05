from models import Platform
from services.publishers.base import PlatformPublisher
from services.publishers.facebook import FacebookPublisher
from services.publishers.linkedin import LinkedInPublisher
from services.publishers.reddit import RedditPublisher


def get_publisher(platform: Platform) -> PlatformPublisher:
    if platform == Platform.REDDIT:
        return RedditPublisher()
    if platform == Platform.FACEBOOK:
        return FacebookPublisher()
    if platform == Platform.LINKEDIN:
        return LinkedInPublisher()
    raise NotImplementedError(f"No publisher configured for platform: {platform.value}")
