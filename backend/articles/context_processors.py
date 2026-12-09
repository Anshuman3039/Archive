from django.conf import settings


def reader_site(request):
    return {'READER_SITE_URL': settings.READER_SITE_URL}
