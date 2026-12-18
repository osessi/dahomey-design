/**
 * Fiche d'admission médicale, from pdfcn (https://pdfcn.dev).
 * Copyright (c) 2026 Shadcn Labs. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { PdfForm } from "../../form/form";
import { PdfList } from "../../list/list";
import { PageFooter } from "../../page-footer/page-footer";
import { PageHeader } from "../../page-header/page-header";
import { PdfImage } from "../../pdf-image/pdf-image";
import { Section } from "../../section/section";
import { PdfSignatureBlock } from "../../signature/signature";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "../../table/table";
import { Text } from "../../text/text";
import {
  PdfcnThemeProvider,
  usePdfcnTheme,
  useSafeMemo,
} from "../../theme-provider";
import {
  View,
  StyleSheet,
  Document,
  Page,
} from "../../../lib/pdf-primitives";
import { resolveColor } from "../../../lib/resolve-color";
import type { PdfcnTheme } from "../../../types/pdf-themes";

import type { MedicalIntakeFormProps } from "./medical-intake-form.types";

const FORM_VERSION = "Formulaire v1.0 · révisé 09/2026";
const FORM_STYLE = { marginBottom: 0 };

const MEDICAL_CONDITIONS = [
  "Diabète",
  "Hypertension",
  "Maladie cardiaque",
  "Asthme",
  "BPCO",
  "Cancer",
  "AVC",
  "Trouble thyroïdien",
  "Maladie rénale",
  "Maladie du foie",
  "Crises / épilepsie",
  "Autre",
];

const CONSENT_ACKNOWLEDGMENTS = [
  { checked: false, text: "J'ai lu et compris le consentement ci-dessus." },
  { checked: false, text: "J'ai reçu la notice d'information sur mes données." },
];

const MEDICATION_ROWS = [
  "medication-1",
  "medication-2",
  "medication-3",
  "medication-4",
];

const ALLERGY_ROWS = ["allergy-1", "allergy-2", "allergy-3"];

const BLANK_CELL = <View style={{ minHeight: 14 }} />;

const blankChecklist = (labels: string[]) =>
  labels.map((text) => ({ checked: false, text }));

const createIntakeStyles = (t: PdfcnTheme) =>
  StyleSheet.create({
    column: { flex: 1 },
    consentText: {
      fontSize: t.primitives.typography.xs,
      lineHeight: 1.4,
      marginBottom: 6,
    },
    labelText: { fontSize: 9, fontWeight: "bold", letterSpacing: 0.6 },
    page: {
      backgroundColor: t.colors.background,
      boxSizing: "border-box",
      minHeight: 841,
      paddingBottom: t.spacing.page.marginBottom,
      paddingLeft: t.spacing.page.marginLeft,
      paddingRight: t.spacing.page.marginRight,
      paddingTop: t.spacing.page.marginTop,
      position: "relative",
    },
    pageBreak: { breakAfter: "page" },
    pageTwo: { paddingBottom: 44, paddingTop: 24 },
    pageTwoHeader: {
      alignItems: "flex-end",
      flexDirection: "row",
      justifyContent: "space-between",
      marginBottom: 8,
    },
    reasonBox: {
      borderColor: t.colors.border,
      borderRadius: t.primitives.borderRadius.sm,
      borderStyle: "solid",
      borderWidth: 1,
      minHeight: 40,
    },
    row: { flexDirection: "row", gap: 20 },
    section: { marginBottom: 4 },
    signature: { marginBottom: 0, marginTop: 8 },
    title: { fontSize: 13, fontWeight: "bold" },
  });

type IntakeStyles = ReturnType<typeof createIntakeStyles>;

const useIntakeStyles = (): { styles: IntakeStyles; theme: PdfcnTheme } => {
  const theme = usePdfcnTheme();
  const styles = useSafeMemo(() => createIntakeStyles(theme), [theme]);
  return { styles, theme };
};

const SectionLabel = ({ accent, label }: { accent: string; label: string }) => {
  const { styles } = useIntakeStyles();

  return (
    <View
      style={{
        borderBottomColor: accent,
        borderBottomStyle: "solid",
        borderBottomWidth: 1,
        marginBottom: 4,
        paddingBottom: 2,
      }}
    >
      <Text noMargin style={styles.labelText} transform="uppercase">
        {label}
      </Text>
    </View>
  );
};

const IntakeHeader = ({
  clinicAddress,
  clinicLogo,
  clinicName,
  clinicPhone,
}: Pick<
  MedicalIntakeFormProps,
  "clinicAddress" | "clinicLogo" | "clinicName" | "clinicPhone"
>) => (
  <PageHeader
    logo={
      clinicLogo ? (
        <PdfImage
          height={48}
          src={clinicLogo}
          style={{ margin: 0 }}
          width={48}
        />
      ) : undefined
    }
    marginBottom={16}
    rightSubText={clinicAddress}
    rightText={clinicPhone}
    subtitle="Fiche d'admission"
    title={clinicName}
    variant="logo-left"
  />
);

const SecondPageHeader = ({
  clinicName,
  clinicPhone,
}: Pick<MedicalIntakeFormProps, "clinicName" | "clinicPhone">) => {
  const { styles } = useIntakeStyles();

  return (
    <View style={styles.pageTwoHeader}>
      <Text noMargin style={styles.title}>
        {`${clinicName} · fiche d'admission (suite)`}
      </Text>
      <Text color="mutedForeground" noMargin variant="xs">
        {clinicPhone}
      </Text>
    </View>
  );
};

const IntakeFooter = ({
  clinicAddress,
  clinicPhone,
  page,
  totalPages,
}: Pick<MedicalIntakeFormProps, "clinicAddress" | "clinicPhone"> & {
  page: number;
  totalPages: number;
}) => {
  const { theme } = useIntakeStyles();

  return (
    <PageFooter
      address={clinicAddress}
      leftText={FORM_VERSION}
      pagePadding={theme.spacing.page.marginLeft}
      phone={clinicPhone}
      rightText={`Page ${page} sur ${totalPages}`}
      sticky
      variant="three-column"
    />
  );
};

const PersonalInfoSection = () => (
  <PdfForm
    groups={[
      {
        fields: [
          { height: 14, label: "Nom complet" },
          { height: 14, hint: "JJ / MM / AAAA", label: "Date de naissance" },
          { height: 14, label: "Genre" },
          { height: 14, hint: "+229 01 97 00 00", label: "Téléphone" },
          { height: 14, label: "Adresse e-mail" },
        ],
        layout: "two-column",
        title: "Patient",
      },
      {
        fields: [
          { height: 14, label: "Adresse", width: "100%" },
          { height: 14, label: "Ville" },
          { height: 14, label: "Département" },
          { height: 14, label: "Code postal" },
        ],
        layout: "two-column",
        title: "Adresse",
      },
    ]}
    style={FORM_STYLE}
    variant="underline"
  />
);

const EmergencyContactSection = () => (
  <PdfForm
    groups={[
      {
        fields: [
          { height: 14, label: "Personne à prévenir" },
          { height: 14, label: "Lien" },
          { height: 14, label: "Téléphone" },
        ],
        layout: "two-column",
        title: "En cas d'urgence",
      },
    ]}
    style={FORM_STYLE}
    variant="underline"
  />
);

const InsuranceSection = () => (
  <PdfForm
    groups={[
      {
        fields: [
          { height: 14, label: "Assureur" },
          { height: 14, label: "N° de contrat" },
          { height: 14, label: "N° de groupe" },
          { height: 14, label: "Assuré principal" },
        ],
        layout: "two-column",
        title: "Assurance",
      },
    ]}
    style={FORM_STYLE}
    variant="underline"
  />
);

const MedicalHistorySection = ({ accent }: { accent: string }) => {
  const { styles } = useIntakeStyles();

  return (
    <View style={styles.section}>
      <SectionLabel accent={accent} label="Antécédents" />
      <View style={styles.row}>
        <View style={styles.column}>
          <PdfList
            gap="xs"
            items={blankChecklist(MEDICAL_CONDITIONS.slice(0, 4))}
            variant="checklist"
          />
        </View>
        <View style={styles.column}>
          <PdfList
            gap="xs"
            items={blankChecklist(MEDICAL_CONDITIONS.slice(4, 8))}
            variant="checklist"
          />
        </View>
        <View style={styles.column}>
          <PdfList
            gap="xs"
            items={blankChecklist(MEDICAL_CONDITIONS.slice(8))}
            variant="checklist"
          />
        </View>
      </View>
    </View>
  );
};

const MedicationsSection = ({ accent }: { accent: string }) => {
  const { styles } = useIntakeStyles();

  return (
    <View style={styles.section}>
      <SectionLabel accent={accent} label="Traitements en cours" />
      <Table variant="grid">
        <TableHeader>
          <TableRow header>
            <TableCell>Médicament</TableCell>
            <TableCell>Posologie</TableCell>
            <TableCell>Fréquence</TableCell>
            <TableCell>Prescripteur</TableCell>
          </TableRow>
        </TableHeader>
        <TableBody>
          {MEDICATION_ROWS.map((row) => (
            <TableRow key={row}>
              <TableCell>{BLANK_CELL}</TableCell>
              <TableCell>{BLANK_CELL}</TableCell>
              <TableCell>{BLANK_CELL}</TableCell>
              <TableCell>{BLANK_CELL}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </View>
  );
};

const AllergiesSection = ({ accent }: { accent: string }) => {
  const { styles } = useIntakeStyles();

  return (
    <View style={styles.section}>
      <SectionLabel accent={accent} label="Allergies" />
      <Table variant="grid">
        <TableHeader>
          <TableRow header>
            <TableCell>Allergène</TableCell>
            <TableCell>Réaction</TableCell>
            <TableCell>Gravité</TableCell>
          </TableRow>
        </TableHeader>
        <TableBody>
          {ALLERGY_ROWS.map((row) => (
            <TableRow key={row}>
              <TableCell>{BLANK_CELL}</TableCell>
              <TableCell>{BLANK_CELL}</TableCell>
              <TableCell>{BLANK_CELL}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </View>
  );
};

const ReasonForVisitSection = ({ accent }: { accent: string }) => {
  const { styles } = useIntakeStyles();

  return (
    <View style={styles.section}>
      <SectionLabel accent={accent} label="Motif de la consultation" />
      <View style={styles.reasonBox} />
    </View>
  );
};

const ConsentSection = ({
  accent,
  accentColor,
  clinicName,
}: Pick<MedicalIntakeFormProps, "accentColor" | "clinicName"> & {
  accent: string;
}) => {
  const { styles } = useIntakeStyles();

  return (
    <View style={styles.section}>
      <SectionLabel accent={accent} label="Consentement et autorisation" />
      <Section
        accentColor={accentColor}
        padding="sm"
        spacing="none"
        variant="highlight"
      >
        <Text color="mutedForeground" noMargin style={styles.consentText}>
          {`J'autorise ${clinicName} à me soigner et à transmettre les informations nécessaires au remboursement de cette consultation. Je reconnais avoir reçu la notice expliquant l'usage de mes données de santé.`}
        </Text>
        <PdfList gap="xs" items={CONSENT_ACKNOWLEDGMENTS} variant="checklist" />
      </Section>
      <PdfSignatureBlock
        signers={[{ label: "Signature du patient ou du tuteur" }, { label: "Date" }]}
        style={styles.signature}
        variant="double"
      />
    </View>
  );
};

type IntakeSections = Required<
  Pick<
    MedicalIntakeFormProps,
    | "allergies"
    | "consent"
    | "emergencyContact"
    | "insurance"
    | "medicalHistory"
    | "medications"
    | "personalInfo"
    | "reasonForVisit"
  >
>;

const resolveSections = (props: MedicalIntakeFormProps): IntakeSections => ({
  allergies: props.allergies ?? true,
  consent: props.consent ?? true,
  emergencyContact: props.emergencyContact ?? true,
  insurance: props.insurance ?? true,
  medicalHistory: props.medicalHistory ?? true,
  medications: props.medications ?? true,
  personalInfo: props.personalInfo ?? true,
  reasonForVisit: props.reasonForVisit ?? true,
});

const hasSecondPage = (sections: IntakeSections) =>
  sections.allergies ||
  sections.consent ||
  sections.medications ||
  sections.reasonForVisit;

const FirstPage = ({
  clinicAddress,
  clinicLogo,
  clinicName,
  clinicPhone,
  sections,
  totalPages,
}: Pick<
  MedicalIntakeFormProps,
  "clinicAddress" | "clinicLogo" | "clinicName" | "clinicPhone"
> & {
  sections: IntakeSections;
  totalPages: number;
}) => {
  const { styles } = useIntakeStyles();

  return (
    <Page
      size="A4"
      style={totalPages > 1 ? [styles.page, styles.pageBreak] : styles.page}
    >
      <IntakeHeader
        clinicAddress={clinicAddress}
        clinicLogo={clinicLogo}
        clinicName={clinicName}
        clinicPhone={clinicPhone}
      />
      {sections.personalInfo ? <PersonalInfoSection /> : null}
      {sections.emergencyContact ? <EmergencyContactSection /> : null}
      {sections.insurance ? <InsuranceSection /> : null}
      <IntakeFooter
        clinicAddress={clinicAddress}
        clinicPhone={clinicPhone}
        page={1}
        totalPages={totalPages}
      />
    </Page>
  );
};

const SecondPage = ({
  accent,
  accentColor,
  clinicAddress,
  clinicName,
  clinicPhone,
  sections,
  totalPages,
}: Pick<
  MedicalIntakeFormProps,
  "accentColor" | "clinicAddress" | "clinicName" | "clinicPhone"
> & {
  accent: string;
  sections: IntakeSections;
  totalPages: number;
}) => {
  const { styles } = useIntakeStyles();

  return (
    <Page size="A4" style={[styles.page, styles.pageTwo]}>
      <SecondPageHeader clinicName={clinicName} clinicPhone={clinicPhone} />
      {sections.medicalHistory ? (
        <MedicalHistorySection accent={accent} />
      ) : null}
      {sections.medications ? <MedicationsSection accent={accent} /> : null}
      {sections.allergies ? <AllergiesSection accent={accent} /> : null}
      {sections.reasonForVisit ? (
        <ReasonForVisitSection accent={accent} />
      ) : null}
      {sections.consent ? (
        <ConsentSection
          accent={accent}
          accentColor={accentColor}
          clinicName={clinicName}
        />
      ) : null}
      <IntakeFooter
        clinicAddress={clinicAddress}
        clinicPhone={clinicPhone}
        page={2}
        totalPages={totalPages}
      />
    </Page>
  );
};

const MedicalIntakeFormContent = (props: MedicalIntakeFormProps) => {
  const { theme } = useIntakeStyles();
  const sections = resolveSections(props);
  const accent = props.accentColor
    ? resolveColor(props.accentColor, theme.colors)
    : theme.colors.primary;
  const totalPages = hasSecondPage(sections) ? 2 : 1;

  return (
    <Document title={`${props.clinicName} · fiche d'admission`}>
      <FirstPage
        clinicAddress={props.clinicAddress}
        clinicLogo={props.clinicLogo}
        clinicName={props.clinicName}
        clinicPhone={props.clinicPhone}
        sections={sections}
        totalPages={totalPages}
      />
      {totalPages > 1 ? (
        <SecondPage
          accent={accent}
          accentColor={props.accentColor}
          clinicAddress={props.clinicAddress}
          clinicName={props.clinicName}
          clinicPhone={props.clinicPhone}
          sections={sections}
          totalPages={totalPages}
        />
      ) : null}
    </Document>
  );
};

/**
 * Print-ready medical intake form with patient, emergency contact, insurance,
 * medical history, medication, allergy, reason for visit, and consent
 * sections. Every section can be hidden through its boolean prop, and all
 * fields are left blank for the patient to complete by hand.
 */
export const MedicalIntakeFormDocument = ({
  theme,
  ...props
}: MedicalIntakeFormProps) => (
  <PdfcnThemeProvider theme={theme}>
    <MedicalIntakeFormContent {...props} />
  </PdfcnThemeProvider>
);
