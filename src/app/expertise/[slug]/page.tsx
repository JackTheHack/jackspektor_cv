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
  const isSingleImage = images.length === 1;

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
        <div
          className={
            isSingleImage
              ? 'mx-auto mt-6 flex w-full max-w-3xl justify-center'
              : 'mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3'
          }
        >
          {images.map((image, index) => {
            const alt =
              caseStudy?.imageAlts?.[index] ??
              `${caseStudy?.organization ?? caseStudy?.title} app design screenshot ${index + 1}`;

            return (
              <figure
                key={`image${index}`}
                className={isSingleImage ? 'flex w-full flex-col gap-2' : 'flex flex-col gap-2'}
              >
                <div
                  className={
                    isSingleImage
                      ? 'relative aspect-[3/2] w-full overflow-hidden rounded-lg bg-white dark:bg-gray-900'
                      : 'relative aspect-[3/4] w-full overflow-hidden rounded-lg bg-white dark:bg-gray-900'
                  }
                >
                  <Image
                    src={image}
                    alt={alt}
                    fill
                    className="object-contain p-4"
                    sizes={
                      isSingleImage
                        ? '(max-width: 768px) 100vw, 768px'
                        : '(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw'
                    }
                  />
                </div>
                {caseStudy?.imageAlts?.[index] ? (
                  <figcaption className="text-center text-sm text-gray-600 dark:text-gray-300">
                    {caseStudy.imageAlts[index]}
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