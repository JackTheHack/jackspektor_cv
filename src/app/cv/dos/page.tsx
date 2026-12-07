import { Metadata } from 'next';
import CVDosView from 'src/components/CVDos/CVDosView';
import { fullName } from 'src/helpers/utils';

export const metadata: Metadata = {
  title: `DOS CV | ${fullName}`,
  description: `Norton Commander–style printable CV for ${fullName}.`,
};

type DosCvPageProps = {
  searchParams?: { print?: string };
};

export default function DosCvPage({ searchParams }: DosCvPageProps) {
  const printMode = searchParams?.print === '1';
  return <CVDosView printMode={printMode} />;
}
