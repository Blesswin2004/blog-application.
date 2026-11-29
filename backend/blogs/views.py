from rest_framework import generics
from rest_framework.permissions import IsAuthenticatedOrReadOnly

from .models import Blog
from .permissions import IsAuthorOrReadOnly
from .serializers import BlogSerializer


class BlogListCreateView(generics.ListCreateAPIView):
    queryset = Blog.objects.select_related("author").all()
    serializer_class = BlogSerializer

    permission_classes = [
        IsAuthenticatedOrReadOnly,
    ]

    def perform_create(self, serializer):
        serializer.save(author=self.request.user)


class BlogDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Blog.objects.select_related("author").all()
    serializer_class = BlogSerializer

    permission_classes = [
        IsAuthenticatedOrReadOnly,
        IsAuthorOrReadOnly,
    ]