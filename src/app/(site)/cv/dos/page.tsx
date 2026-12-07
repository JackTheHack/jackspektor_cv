import { Metadata } from 'next';
import CVDosView from 'src/components/CVDos/CVDosView';
import { fullName } from 'src/helpers/utils';

export const metadata: Metadata = {
  title: `DOS CV | ${fullName}`,
  description: `Norton Commander–style printable CV for ${fullName}.`,
};

export default function DosCvPage() {
  return <CVDosView />;
}
