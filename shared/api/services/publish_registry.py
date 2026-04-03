from shared.api.models import Platform
from shared.api.services.publishers.base import PlatformPublisher
from shared.api.services.publishers.facebook import FacebookPublisher
from shared.api.services.publishers.linkedin import LinkedInPublisher
from shared.api.services.publishers.reddit import RedditPublisher


def get_publisher(platform: Platform) -> PlatformPublisher:
    if platform == Platform.REDDIT:
        return RedditPublisher()
    if platform == Platform.FACEBOOK:
        return FacebookPublisher()
    if platform == Platform.LINKEDIN:
        return LinkedInPublisher()
    raise NotImplementedError(f"No publisher configured for platform: {platform.value}")
