'use client';

import Image from 'next/image';
import { notFound, usePathname } from 'next/navigation';
import { Expertise, CaseStudy } from '@content';
import { allCaseStudies, allExpertises } from '@content';

export default function ExpertiseDetailsPage() {
  const pathName = usePathname();

  let expertiseObj = allExpertises.find(
    (x) => '/expertise/' + x.slug == pathName,
  );

  if (!expertiseObj) {
    return <div>{pathName}</div>;
  }

  let caseStudyObj = null;

  if (expertiseObj.caseStudy) {
    caseStudyObj = allCaseStudies.find(
      (x) => x._raw.flattenedPath == expertiseObj.caseStudy,
    );
  }

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-12">
        <div className="mb-12 flex flex-col items-center text-center">
          <h1 className="mb-4 text-4xl font-bold">{expertiseObj.title}</h1>
          <p
            className="p-8 text-left text-xl"
            dangerouslySetInnerHTML={{ __html: expertiseObj.body.html }}
          ></p>
        </div>
        {caseStudyObj && <CaseStudyBlock caseStudy={caseStudyObj} />}
      </div>
    </div>
  );
}

function CaseStudyBlock({
  caseStudy,
}: {
  caseStudy: CaseStudy | null | undefined;
}) {
  const isPortraitGallery = caseStudy?.galleryLayout === 'portrait';
  const isLandscapeGallery = caseStudy?.galleryLayout === 'landscape';

  const gridClass = isPortraitGallery
    ? 'grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3'
    : isLandscapeGallery
      ? 'grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3'
      : 'grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3';

  const frameClass = isPortraitGallery
    ? 'relative mx-auto aspect-[9/16] w-full max-w-[280px] overflow-hidden rounded-lg bg-gray-200 dark:bg-gray-900'
    : isLandscapeGallery
      ? 'relative aspect-[4/3] w-full overflow-hidden rounded-lg bg-gray-200 dark:bg-gray-900'
      : 'relative overflow-hidden rounded-lg';

  const imageClass =
    isPortraitGallery || isLandscapeGallery
      ? 'h-full w-full object-contain'
      : 'rounded-lg';

  return (
    <div className="mt-12 rounded-lg bg-gray-100 p-8 dark:bg-gray-800">
      <h2 className="mb-4 text-3xl font-semibold">
        Case Study: {caseStudy?.title}
      </h2>
      <p
        className="mb-6 text-lg"
        dangerouslySetInnerHTML={{ __html: caseStudy?.body.html || '' }}
      ></p>
      <div className={gridClass}>
        {caseStudy?.images?.map((image, index) => {
          const alt =
            caseStudy.imageAlts?.[index] ?? `Case study image ${index + 1}`;
          const caption = caseStudy.imageCaptions?.[index];

          return (
            <figure key={`image${index}`} className="flex flex-col gap-2">
              <div className={frameClass}>
                <Image
                  src={image}
                  alt={alt}
                  width={
                    isPortraitGallery ? 280 : isLandscapeGallery ? 540 : 300
                  }
                  height={
                    isPortraitGallery ? 498 : isLandscapeGallery ? 405 : 200
                  }
                  className={imageClass}
                />
              </div>
              {caption ? (
                <figcaption className="text-center text-sm text-gray-600 dark:text-gray-400">
                  {caption}
                </figcaption>
              ) : null}
            </figure>
          );
        })}
      </div>
    </div>
  );
}
