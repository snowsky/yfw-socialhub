from ...models import Platform
from .publishers.base import PlatformPublisher
from .publishers.facebook import FacebookPublisher
from .publishers.linkedin import LinkedInPublisher
from .publishers.reddit import RedditPublisher


def get_publisher(platform: Platform) -> PlatformPublisher:
    if platform == Platform.REDDIT:
        return RedditPublisher()
    if platform == Platform.FACEBOOK:
        return FacebookPublisher()
    if platform == Platform.LINKEDIN:
        return LinkedInPublisher()
    raise NotImplementedError(f"No publisher configured for platform: {platform.value}")
