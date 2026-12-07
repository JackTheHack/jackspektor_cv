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
  const images = caseStudy?.images ?? [];
  const isPortraitGallery = caseStudy?.galleryLayout === 'portrait';
  const isLandscapeGallery = caseStudy?.galleryLayout === 'landscape';
  const isSingleGallery =
    caseStudy?.galleryLayout === 'single' || images.length === 1;

  const gridClass = isSingleGallery
    ? 'mt-6 grid grid-cols-1'
    : isPortraitGallery
      ? 'mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3'
      : isLandscapeGallery
        ? 'mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2'
        : 'mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3';

  const frameClass = isPortraitGallery
    ? 'relative mx-auto aspect-[9/16] w-full max-w-[280px] overflow-hidden rounded-lg bg-gray-200 dark:bg-gray-900'
    : isLandscapeGallery
      ? 'relative aspect-[4/3] w-full overflow-hidden rounded-lg bg-gray-200 dark:bg-gray-900'
      : 'relative overflow-hidden rounded-lg';

  const imageClass =
    isPortraitGallery || isLandscapeGallery
      ? 'h-full w-full object-contain'
      : 'h-auto w-full rounded-lg';

  const figureClass = isSingleGallery
    ? 'mx-auto flex w-full max-w-3xl flex-col gap-2'
    : 'flex flex-col gap-2';

  return (
    <div className="mt-12 rounded-lg bg-gray-100 p-8 dark:bg-gray-800">
      <h2 className="mb-4 text-3xl font-semibold">
        Case Study: {caseStudy?.title}
      </h2>
      <p
        className="text-lg"
        dangerouslySetInnerHTML={{ __html: caseStudy?.body.html || '' }}
      ></p>
      {images.length > 0 ? (
        <div className={gridClass}>
          {images.map((image, index) => {
            const label = caseStudy?.organization ?? caseStudy?.title ?? 'Case study';
            const alt =
              caseStudy?.imageAlts?.[index] ??
              `${label} app design screenshot ${index + 1}`;
            const caption = caseStudy?.imageCaptions?.[index];

            return (
              <figure key={`image${index}`} className={figureClass}>
                {isPortraitGallery || isLandscapeGallery ? (
                  <div className={frameClass}>
                    <Image
                      src={image}
                      alt={alt}
                      width={
                        isPortraitGallery ? 280 : isLandscapeGallery ? 540 : 300
                      }
                      height={
                        isPortraitGallery
                          ? 498
                          : isLandscapeGallery
                            ? 405
                            : 200
                      }
                      className={imageClass}
                      sizes={
                        isSingleGallery
                          ? '(max-width: 768px) 100vw, 768px'
                          : '(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw'
                      }
                    />
                  </div>
                ) : (
                  <Image
                    src={image}
                    alt={alt}
                    width={600}
                    height={400}
                    className={imageClass}
                    sizes={
                      isSingleGallery
                        ? '(max-width: 768px) 100vw, 768px'
                        : '(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw'
                    }
                  />
                )}
                {caption ? (
                  <figcaption className="text-center text-sm text-gray-600 dark:text-gray-300">
                    {caption}
                  </figcaption>
                ) : null}
              </figure>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}