from django.urls import include, path
from rest_framework.routers import DefaultRouter
from . import feeds, views

router = DefaultRouter()
router.register(r'articles', views.ArticleViewSet, basename='article')
router.register(r'documents', views.DocumentViewSet, basename='document')

urlpatterns = [
    path('health/', views.health_check, name='health_check'),
    path('api/climate-news/', views.climate_news_api, name='climate_news_api'),
    path('api/', include(router.urls)),
    path('rss.xml', feeds.LatestArticlesFeed(), name='articles_rss'),
    path('studio/', views.studio_list, name='studio_list'),
    path('studio/write/', views.studio_write, name='studio_write'),
    path('studio/edit/<slug:slug>/', views.studio_edit, name='studio_edit'),
    path('studio/toggle/<slug:slug>/', views.studio_toggle_publish, name='studio_toggle_publish'),
    path('studio/delete/<slug:slug>/', views.studio_delete, name='studio_delete'),
    path('studio/upload-image/', views.studio_upload_image, name='studio_upload_image'),
    path('studio/upload-video/', views.studio_upload_video, name='studio_upload_video'),
    path('studio/documents/', views.studio_documents, name='studio_documents'),
    path('studio/documents/toggle/<int:pk>/', views.studio_document_toggle, name='studio_document_toggle'),
    path('studio/documents/delete/<int:pk>/', views.studio_document_delete, name='studio_document_delete'),
]
