import { useEffect, useState } from 'react';
type Metadata = { seoTitle?: string; metaDescription?: string; canonicalPath?: string; robots?: string; ogTitle?: string; ogDescription?: string; ogImageUrl?: string; pageType?: string; knowledgeGraph?: Record<string,unknown> };
let request: Promise<Record<string,Metadata>> | undefined;
export function usePublishedSeoMetadata(path: string) {
  const [all,setAll]=useState<Record<string,Metadata>>({});
  useEffect(()=>{
    let mounted=true;
    request ??= fetch('/public-seo-metadata.json').then(response=>response.ok?response.json():{}).catch(()=>{request=undefined;return {};});
    void request.then(data=>{if(mounted)setAll(data);});return()=>{mounted=false;};
  },[]);
  return all[path.replace(/\/+$/,'')||'/'];
}
