from django.urls import include, path
from rest_framework.routers import DefaultRouter
from . import feeds, views

router = DefaultRouter()
router.register(r'articles', views.ArticleViewSet, basename='article')

urlpatterns = [
    path('api/', include(router.urls)),
    path('rss.xml', feeds.LatestArticlesFeed(), name='articles_rss'),
    path('studio/', views.studio_list, name='studio_list'),
    path('studio/write/', views.studio_write, name='studio_write'),
    path('studio/edit/<slug:slug>/', views.studio_edit, name='studio_edit'),
    path('studio/toggle/<slug:slug>/', views.studio_toggle_publish, name='studio_toggle_publish'),
    path('studio/delete/<slug:slug>/', views.studio_delete, name='studio_delete'),
    path('studio/upload-image/', views.studio_upload_image, name='studio_upload_image'),
]
