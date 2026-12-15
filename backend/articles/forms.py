from django import forms
from .models import Article, Document


class ArticleForm(forms.ModelForm):
    series_order = forms.IntegerField(required=False, min_value=1, initial=1)
    published_at = forms.DateTimeField(
        required=False,
        input_formats=['%Y-%m-%dT%H:%M', '%Y-%m-%d %H:%M:%S', '%Y-%m-%d %H:%M'],
    )

    class Meta:
        model = Article
        fields = [
            'title',
            'subtitle',
            'category',
            'tags',
            'series_name',
            'series_order',
            'author',
            'cover_image_url',
            'cover_image_description',
            'cover_image_credit',
            'cover_video_url',
            'excerpt',
            'content',
            'published_at',
            'featured',
            'is_spotlight',
        ]

    def clean_series_order(self):
        return self.cleaned_data.get('series_order') or 1


class DocumentForm(forms.ModelForm):
    class Meta:
        model = Document
        fields = ['title', 'description', 'category', 'file', 'is_published']
