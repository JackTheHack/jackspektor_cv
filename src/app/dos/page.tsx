import { Metadata } from 'next';
import DosSiteApp from 'src/components/DosSite/DosSiteApp';
import { buildDosSitePayload } from 'src/lib/dos-site/buildContent';
import { parseRssFeed } from 'src/helpers/parseRss';
import { fullName } from 'src/helpers/utils';

export const metadata: Metadata = {
  title: `DOS Mode | ${fullName}`,
  description: `Norton Commander–style portfolio browser for ${fullName}.`,
};

export default async function DosSitePage() {
  let articles: Awaited<ReturnType<typeof parseRssFeed>> = [];
  try {
    articles = await parseRssFeed('https://jackspektor.medium.com/feed');
  } catch {
    articles = [];
  }

  const payload = await buildDosSitePayload(articles);

  return <DosSiteApp payload={payload} />;
}
