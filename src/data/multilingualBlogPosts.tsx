import type { BlogPostData } from './blogPosts';
import articles from './multilingualArticles.json';

export const multilingualBlogPosts: BlogPostData[] = articles.map(article => ({
  ...article, content: <div dangerouslySetInnerHTML={{ __html: article.contentHtml }} />,
}));

export const withMultilingualArticles = (existing: BlogPostData[]): BlogPostData[] => [
  ...multilingualBlogPosts,
  ...existing.filter(post => !multilingualBlogPosts.some(article => article.slug === post.slug)),
];
