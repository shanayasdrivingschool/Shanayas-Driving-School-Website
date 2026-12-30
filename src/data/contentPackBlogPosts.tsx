import type { BlogPostData } from './blogPosts';
import articles from './contentPackArticles.json';

const contentPackPosts: BlogPostData[] = articles.map(article => ({
  ...article,
  content: <div dangerouslySetInnerHTML={{ __html: article.contentHtml }} />,
}));

export const withContentPackArticles = (existing: BlogPostData[]): BlogPostData[] => [
  ...contentPackPosts,
  ...existing.filter(post => !contentPackPosts.some(article => article.slug === post.slug)),
];
