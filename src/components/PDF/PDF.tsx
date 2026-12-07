/* eslint-disable jsx-a11y/alt-text */
import {
  PrivateField,
  ProfessionalExperience,
  additionalInfo,
  personal,
} from '@content';
import { getSkillsPdfLines } from '@/lib/skillsNetwork/buildGraph';
import profileImage from '../../../public/images/profile.png';
import {
  Document,
  Font,
  Page,
  Image,
  StyleSheet,
  Text,
  Link,
  View,
} from '@react-pdf/renderer';
import { HtmlProps } from 'node_modules/react-pdf-html/dist/types/Html';
import React from 'react';
import Html from 'react-pdf-html';
import { htmlRenderers } from 'src/components/PDF/htmlRenderers';
import resumeConfig from '../../../edit-me/config/resumeConfig';
import { Theme } from '../../../edit-me/types/Config';
import { contrastColor } from '../../helpers/colorContrast';
import { getAccentColor, getNeutralColor } from '../../helpers/colors';
import {
  fullName,
  sortedAchievements,
  sortedPreviousTitles,
  sortedProfessionalExperiences,
} from '../../helpers/utils';
import { BuildingColumns } from './Icons/BuildingColumns';
import { CircleBriefcase } from './Icons/CircleBriefcase';
import { CircleCheck } from './Icons/CircleCheck';
import { CircleGraduationCap } from './Icons/CircleGraduationCap';
import { CircleIdCard } from './Icons/CircleIdCard';
import { CirclePaintbrush } from './Icons/CirclePaintbrush';
import { CircleUser } from './Icons/CircleUser';
import { Star } from './Icons/Star';
const theme = resumeConfig.pdfTheme;
const albertSrc = 'https://fonts.gstatic.com/s/albertsans/v1';
const jetbrainsSrc = 'https://fonts.gstatic.com/s/jetbrainsmono/v18';

Font.register({
  family: 'Albert Sans',
  fonts: [
    {
      fontStyle: 'normal',
      fontWeight: 400,
      src: `${albertSrc}/i7dZIFdwYjGaAMFtZd_QA3xXSKZqhr-TenSHq5P_rI32TxAj1g.ttf`,
    },
    {
      fontStyle: 'italic',
      fontWeight: 400,
      src: `${albertSrc}/i7dfIFdwYjGaAMFtZd_QA1Zeelmy79QJ1HOSY9AX74fybRUz1r5t.ttf`,
    },
    {
      fontStyle: 'normal',
      fontWeight: 700,
      src: `${albertSrc}/i7dZIFdwYjGaAMFtZd_QA3xXSKZqhr-TenSHTJT_rI32TxAj1g.ttf`,
    },
    {
      fontStyle: 'italic',
      fontWeight: 700,
      src: `${albertSrc}/i7dfIFdwYjGaAMFtZd_QA1Zeelmy79QJ1HOSY9Dw6IfybRUz1r5t.ttf`,
    },
  ],
});

Font.register({
  family: 'JetBrains Mono',
  fonts: [
    {
      fontStyle: 'normal',
      fontWeight: 500,
      src: `${jetbrainsSrc}/tDbY2o-flEEny0FZhsfKu5WU4zr3E_BX0PnT8RD8yKxjPVmUsaaDhw.ttf`,
    },
  ],
});

const hyphenationCallback = (word: string) => {
  // don't hyphenate
  return [word];
};

Font.registerHyphenationCallback(hyphenationCallback);

Font.registerEmojiSource({
  format: 'png',
  url: 'https://cdnjs.cloudflare.com/ajax/libs/twemoji/14.0.2/72x72/',
});

const fontSizes = {
  xl: 20,
  l: 18,
  m: 14,
  s: 13,
  xs: 12,
  xxs: 10,
};

const spacers = {
  1: '6px',
  2: '8px',
  3: '10px',
  4: '12px',
  5: '14px',
  6: '16px',
};

const styles = StyleSheet.create({
  page: {
    alignItems: 'stretch',
    backgroundColor: getNeutralColor(1, theme),
    color: getNeutralColor(12, theme),
    display: 'flex',
    flexDirection: 'row',
    flexWrap: 'nowrap',
    fontFamily: 'Albert Sans',
    fontSize: fontSizes.xxs,
    justifyContent: 'flex-start',
    lineHeight: 1.3,
  },
  sidebar: {
    alignSelf: 'stretch',
    backgroundColor: getNeutralColor(3, theme),
    display: 'flex',
    color: getNeutralColor(12, theme),
    flexBasis: '30%',
    flexDirection: 'column',
    flexGrow: 0,
    flexShrink: 1,
  },
  sidebarContent: { padding: spacers[4] },
  header: {
    backgroundColor:
      theme === Theme.Dark
        ? getNeutralColor(2, theme)
        : getAccentColor(9, theme),
    color: contrastColor,
    padding: `${spacers[6]} ${spacers[4]}`,
    textAlign: 'center',
  },
  headerImageContainer: {
    display: 'flex',
    alignSelf: 'stretch',
    alignItems: 'center',
  },
  headerImage: { width: 40, borderRadius: 20, alignSelf: 'center' },
  headerTitle: { fontSize: fontSizes.xl, fontWeight: 700, marginBottom: 10 },
  headerSubtitle: { fontSize: fontSizes.m, fontWeight: 700 },
  main: {
    alignSelf: 'stretch',
    display: 'flex',
    flexBasis: '70%',
    flexDirection: 'column',
    flexGrow: 1,
    flexShrink: 0,
    padding: spacers[4],
  },
  section: { marginBottom: spacers[4], marginTop: spacers[2] },
  sectionHeading: {
    alignItems: 'center',
    display: 'flex',
    flexDirection: 'row',
    fontSize: fontSizes.m,
    fontWeight: 700,
    gap: spacers[1],
  },
  sectionHeadingNonHTML: {
    alignItems: 'center',
    display: 'flex',
    flexDirection: 'row',
    fontSize: fontSizes.m,
    fontWeight: 700,
    gap: spacers[1],
    marginBottom: spacers[1],
  },
  sectionHeadingIcon: {
    height: fontSizes.m,
    marginRight: spacers[1],
    width: fontSizes.m,
  },
  sectionHeadingStars: {
    alignItems: 'center',
    display: 'flex',
    flexDirection: 'row',
  },
  sectionParagraph: {
    fontWeight: 400,
    margin: 0,
  },
  itemHeading: {
    alignItems: 'center',
    display: 'flex',
    flexDirection: 'row',
    fontSize: fontSizes.s,
    fontWeight: 700,
    gap: spacers[1],
    marginBottom: spacers[1],
    marginTop: spacers[3],
  },
  itemSubheadingRow: {
    alignItems: 'center',
    display: 'flex',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacers[1],
    marginBottom: spacers[1],
  },
  itemSubheadingSubRow: {
    display: 'flex',
    flex: '0 0 100%',
  },
  itemSubheading: {
    fontSize: fontSizes.xxs,
  },
  itemSubheadingItalic: {
    fontSize: fontSizes.xxs,
    fontStyle: 'italic',
  },
  professionalTitle: {
    backgroundColor: getNeutralColor(12, theme),
    borderRadius: '3px',
    color: getNeutralColor(1, theme),
    fontWeight: 700,
    paddingHorizontal: spacers[1],
  },
  bold: { fontWeight: 700 },
  flexColumn: { display: 'flex', flexDirection: 'column' },
  flexRow: { alignItems: 'center', display: 'flex', flexDirection: 'row' },
  flexRowAlignStart: {
    alignItems: 'flex-start',
    display: 'flex',
    flexDirection: 'row',
  },
  a: {
    color: getAccentColor(11, theme),
    textDecoration: 'underline',
  },
  list: {
    marginTop: spacers[2],
  },
  code: {
    backgroundColor: getNeutralColor(4, theme),
    borderRadius: '3px',
    fontFamily: 'JetBrains Mono',
    fontWeight: 500,
    paddingHorizontal: spacers[2],
  },
});

const htmlProps: Omit<HtmlProps, 'children'> = {
  renderers: htmlRenderers,
  style: { fontSize: fontSizes.xxs },
  stylesheet: {
    a: styles.a,
    p: styles.sectionParagraph,
    ul: styles.list,
    ol: styles.list,
    code: styles.code,
  },
};

interface PDFProps {
  privateInformation?: PrivateField[];
}

interface ProfessionExperienceProps {
  professionalExperience: ProfessionalExperience;
}

const ProfessionalExperienceDetails: React.FC<ProfessionExperienceProps> = ({
  professionalExperience,
}) => {
  const previousTitlesSorted = professionalExperience.previousTitles
    ? sortedPreviousTitles(professionalExperience.previousTitles)
    : [];
  return (
    <>
      <View style={styles.itemSubheadingRow}>
        <Text style={styles.itemSubheading}>
          {professionalExperience.startDate}—
          {professionalExperience.endDate
            ? professionalExperience.endDate
            : 'Current'}
        </Text>
        <View style={styles.itemSubheadingSubRow}>
          {previousTitlesSorted.length > 0 &&
            previousTitlesSorted?.map((prevTitle, idx) => (
              <Text key={idx} style={styles.itemSubheadingItalic}>
                {prevTitle.title} {prevTitle.startDate}—{prevTitle.endDate}
              </Text>
            ))}
        </View>
      </View>
    </>
  );
};

const PDF: React.FC<PDFProps> = ({ privateInformation }) => {
  const year = new Date().getFullYear();
  try {
    return (
      // @ts-ignore
      <Document
        author={fullName}
        title={`Resumé for ${fullName}, ${year}`}
        pageLayout="singlePage"
      >
        {/* @ts-ignore */}
        <Page size="A4" style={styles.page}>
          <View style={styles.sidebar}>
            <View style={styles.header}>
              <View style={styles.headerImageContainer}>
                <Image
                  src="https://www.jackspektor.com/_next/image?url=%2Fimages%2Fprofile.jpg&w=3840&q=75"
                  style={styles.headerImage}
                ></Image>
              </View>
              <Text style={styles.headerTitle}>{fullName}</Text>
              <Text style={styles.headerSubtitle}>{personal.title}</Text>
            </View>
            <View style={styles.sidebarContent}>
              <View style={styles.section}>
                <View style={styles.sectionHeadingNonHTML}>
                  <CircleUser size={fontSizes.m} />
                  <Text>About Me</Text>
                </View>

                <Html {...htmlProps}>{personal.body.html}</Html>
              </View>
              <View style={styles.section}>
                <View style={styles.sectionHeadingNonHTML}>
                  <CircleIdCard size={fontSizes.m} />
                  <Text>Contact Information</Text>
                </View>
                <View style={styles.flexRow}>
                  <Text style={styles.bold}>Location:</Text>
                  <Text>&nbsp;{personal.location}</Text>
                </View>
                <View style={styles.flexRow}>
                  <Text style={styles.bold}>Phone:</Text>
                  <Text>&nbsp;{personal.phone}</Text>
                </View>
                <View style={styles.flexRow}>
                  <Text style={styles.bold}>Email:</Text>
                  <Text>&nbsp;{personal.email}</Text>
                </View>
                <View style={styles.flexRow}>
                  <Text style={styles.bold}>Website:&nbsp;</Text>
                  <Link>{personal.website}</Link>
                </View>
                {privateInformation?.map((privateField) => (
                  <View key={privateField._id}>
                    <Text style={styles.bold}>{privateField.label}:&nbsp;</Text>
                    <Html {...htmlProps}>{privateField.body.html}</Html>
                  </View>
                ))}
              </View>
              <View style={styles.section}>
                <View style={styles.sectionHeading}>
                  <CircleCheck size={fontSizes.m} />
                  <Text>Skills &amp; Expertise</Text>
                </View>
                {(() => {
                  const { advanced, confident } = getSkillsPdfLines();
                  return (
                    <>
                      <View>
                        <View style={styles.itemHeading}>
                          <View style={styles.sectionHeadingStars}>
                            <Star size={fontSizes.xxs} />
                            <Star size={fontSizes.xxs} />
                            <Star size={fontSizes.xxs} />
                          </View>
                          <Text style={styles.bold}>Advanced</Text>
                        </View>
                        <Text>{advanced.join(', ')}</Text>
                      </View>
                      <View style={{ marginTop: 8 }}>
                        <View style={styles.itemHeading}>
                          <View style={styles.sectionHeadingStars}>
                            <Star size={fontSizes.xxs} />
                            <Star size={fontSizes.xxs} />
                          </View>
                          <Text style={styles.bold}>Confident</Text>
                        </View>
                        <Text>{confident.join(', ')}</Text>
                      </View>
                    </>
                  );
                })()}
              </View>
            </View>
          </View>
          <View style={styles.main}>
            <View style={styles.section}>
              <View style={styles.sectionHeading}>
                <CircleBriefcase size={fontSizes.m} />
                <Text>Professional Experience</Text>
              </View>
              {sortedProfessionalExperiences.map((professionalExperience) => (
                <View key={professionalExperience._id}>
                  <View style={styles.itemHeading}>
                    <Text style={styles.professionalTitle}>
                      {professionalExperience.title}
                    </Text>
                    <Text>&nbsp;at {professionalExperience.organization}</Text>
                  </View>
                  <ProfessionalExperienceDetails
                    professionalExperience={professionalExperience}
                  />
                  <Html {...htmlProps}>{professionalExperience.body.html}</Html>
                </View>
              ))}
            </View>

            <View style={styles.section} break={true}>
              <View style={styles.sectionHeading}>
                <CircleGraduationCap size={fontSizes.m} />
                <Text>Achievements</Text>
              </View>
              {sortedAchievements.map((achievement) => (
                <View key={achievement._id}>
                  <View style={styles.itemHeading}>
                    <Text style={styles.bold}>{achievement.achievement}</Text>
                  </View>
                  <View style={styles.itemSubheadingRow}>
                    <BuildingColumns size={fontSizes.xxs} />
                    <Text style={styles.itemSubheading}>
                      {achievement.organization}
                    </Text>
                  </View>
                  <Text>{achievement.body.raw}</Text>
                </View>
              ))}
            </View>
            <View style={styles.section}>
              <View style={styles.sectionHeading}>
                <CirclePaintbrush size={fontSizes.m} />
                <Text>{additionalInfo.title}</Text>
              </View>
              <Text>{additionalInfo.body.raw}</Text>
            </View>
          </View>
        </Page>
      </Document>
    );
  } catch (error) {
    console.error('PDF Generation Error:', error);
    return <Text>Unable to generate PDF</Text>;
  }
};

export default PDF;
