from datetime import timedelta
from django.contrib.auth.models import User
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import TestCase
from django.utils import timezone
from rest_framework.test import APIClient

from .models import Article, Document


class ReadOnlyApiAndStudioTests(TestCase):
    def setUp(self):
        self.api_client = APIClient()
        self.owner = User.objects.create_user(username='owner', password='secret-password-123')
        self.published = Article.objects.create(
            title='Published Essay',
            content='First paragraph.\n\nSecond paragraph.',
            status=Article.STATUS_PUBLISHED,
        )
        self.draft = Article.objects.create(
            title='Private Draft',
            content='Work in progress.',
            status=Article.STATUS_DRAFT,
        )

    def test_public_api_is_read_only_and_hides_drafts(self):
        res = self.api_client.get('/api/articles/')
        self.assertEqual(res.status_code, 200)
        self.assertEqual(len(res.data), 1)
        self.assertEqual(res.data[0]['slug'], self.published.slug)

        # Drafts cannot be fetched via public API
        draft_res = self.api_client.get(f'/api/articles/{self.draft.slug}/')
        self.assertEqual(draft_res.status_code, 404)

        # Writes are rejected by public API
        post_res = self.api_client.post('/api/articles/', {'title': 'Hack', 'content': 'Body'}, format='json')
        self.assertEqual(post_res.status_code, 405)

    def test_studio_requires_login(self):
        res = self.client.get('/studio/')
        self.assertEqual(res.status_code, 302)
        self.assertIn('/admin/login/', res.url)

    def test_owner_can_write_publish_and_delete_in_django_studio(self):
        self.client.login(username='owner', password='secret-password-123')

        create_res = self.client.post(
            '/studio/write/',
            {
                'title': 'My Favorite Topic',
                'subtitle': 'Personal notes',
                'category': 'Essay',
                'author': 'Owner',
                'cover_image_url': '/images/hero-slide-1.jpg',
                'content': '## Heading\n\nBody text.',
                'action': 'publish',
            },
        )
        self.assertEqual(create_res.status_code, 302)
        created = Article.objects.get(title='My Favorite Topic')
        self.assertEqual(created.status, Article.STATUS_PUBLISHED)

        # Unpublish
        toggle_res = self.client.post(f'/studio/toggle/{created.slug}/')
        self.assertEqual(toggle_res.status_code, 302)
        created.refresh_from_db()
        self.assertEqual(created.status, Article.STATUS_DRAFT)

        # Delete
        del_res = self.client.post(f'/studio/delete/{created.slug}/')
        self.assertEqual(del_res.status_code, 302)
        self.assertFalse(Article.objects.filter(pk=created.pk).exists())

    def test_tag_filter_and_rss_feed(self):
        tagged = Article.objects.create(
            title='Tagged Science Piece',
            category='Science',
            tags='physics, cosmos',
            content='Exploring the cosmos.',
            status=Article.STATUS_PUBLISHED,
        )
        res = self.api_client.get('/api/articles/?tag=cosmos')
        self.assertEqual(res.status_code, 200)
        self.assertEqual(len(res.data), 1)
        self.assertEqual(res.data[0]['slug'], tagged.slug)

        rss_res = self.client.get('/rss.xml')
        self.assertEqual(rss_res.status_code, 200)
        self.assertIn(b'Tagged Science Piece', rss_res.content)

    def test_series_ordering_filter(self):
        Article.objects.create(
            title='Part Two',
            series_name='Deep History',
            series_order=2,
            content='Second part.',
            status=Article.STATUS_PUBLISHED,
        )
        Article.objects.create(
            title='Part One',
            series_name='Deep History',
            series_order=1,
            content='First part.',
            status=Article.STATUS_PUBLISHED,
        )
        res = self.api_client.get('/api/articles/?series=Deep%20History')
        self.assertEqual(res.status_code, 200)
        self.assertEqual([a['title'] for a in res.data], ['Part One', 'Part Two'])

    def test_scheduled_publishing_hides_future_articles(self):
        future = Article.objects.create(
            title='Future Essay',
            content='Scheduled for later.',
            status=Article.STATUS_PUBLISHED,
            published_at=timezone.now() + timedelta(days=2),
        )
        res = self.api_client.get('/api/articles/')
        slugs = [a['slug'] for a in res.data]
        self.assertNotIn(future.slug, slugs)

    def test_document_upload_and_read_only_api(self):
        self.client.login(username='owner', password='secret-password-123')
        sample_file = SimpleUploadedFile('notes.txt', b'Hello archive', content_type='text/plain')
        upload_res = self.client.post(
            '/studio/documents/',
            {
                'title': 'Sample Notes',
                'description': 'Test file',
                'category': 'Notes',
                'file': sample_file,
                'is_published': 'on',
            },
        )
        self.assertEqual(upload_res.status_code, 302)
        doc = Document.objects.get(title='Sample Notes')

        api_res = self.api_client.get('/api/documents/')
        self.assertEqual(api_res.status_code, 200)
        self.assertEqual(len(api_res.data), 1)
        self.assertEqual(api_res.data[0]['file_extension'], 'TXT')

        # Public API rejects POST
        post_res = self.api_client.post('/api/documents/', {'title': 'Nope'}, format='json')
        self.assertEqual(post_res.status_code, 405)

        # Clean up uploaded file
        if doc.file:
            doc.file.delete(save=False)
