from django.contrib.syndication.views import Feed
from django.utils.feedgenerator import Rss201rev2Feed
from .models import Article


class LatestArticlesFeed(Feed):
    feed_type = Rss201rev2Feed
    title = 'Archive — Personal Editorial Journal'
    link = '/'
    description = (
        'A personal collection of stories, essays, ideas, and reflections on '
        'science, technology, history, culture, and everything worth exploring.'
    )

    def items(self):
        return Article.objects.filter(status=Article.STATUS_PUBLISHED)[:20]

    def item_title(self, item):
        return item.title

    def item_description(self, item):
        return item.excerpt or item.subtitle

    def item_link(self, item):
        return f'/articles/{item.slug}'

    def item_pubdate(self, item):
        return item.published_at or item.created_at
