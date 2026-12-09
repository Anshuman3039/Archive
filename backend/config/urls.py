from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import include, path, re_path
from django.views.generic import RedirectView, TemplateView

urlpatterns = [
    path('admin/', admin.site.urls),
    path('', include('articles.urls')),
    *static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT),
]

if settings.FRONTEND_DIST_DIR.exists():
    urlpatterns += [
        re_path(r'^(?!api/|admin/|studio/|media/|static/|rss\.xml).*$', TemplateView.as_view(template_name='index.html')),
    ]
else:
    urlpatterns += [
        path('', RedirectView.as_view(url='/studio/', permanent=False)),
    ]
