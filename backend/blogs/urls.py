from django.urls import path

from .views import BlogDetailView, BlogListCreateView


urlpatterns = [
    path("", BlogListCreateView.as_view(), name="blog_list"),
    path("<int:pk>/", BlogDetailView.as_view(), name="blog_detail"),
]