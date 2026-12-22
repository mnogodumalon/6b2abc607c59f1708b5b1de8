/**
 * Einsatz anlegen — 4-Schritt-Wizard.
 * Steps: 1) Aktives Image wählen → 2) Umgebung, Server, Container, Port-Mapping → 3) Zeitpunkt & Verantwortlicher → 4) Prüfen & anlegen.
 * Reads: images. Writes: einsaetze (create), images (letzter_pull).
 * Composes: IntentWizardShell, EntitySelectStep, Bound, StepNav, SummaryStep, SuccessStep.
 */
import { useState } from 'react';
import { IntentWizardShell, WizardStep } from '@/components/blocks/IntentWizardShell';
import { EntitySelectStep } from '@/components/blocks/EntitySelectStep';
import { Bound } from '@/components/blocks/Bound';
import { StepNav } from '@/components/blocks/StepNav';
import { SummaryStep } from '@/components/blocks/SummaryStep';
import { SuccessStep } from '@/components/blocks/SuccessStep';
import { fieldText, fieldLookup, nowIso } from '@/lib/journey';
import { useEinsatzAnlegenFlow } from '@/lib/journey/flows/EinsatzAnlegen';
import { tx } from '@/i18n';

export default function EinsatzAnlegenPage() {
  const [step, setStep] = useState(1);
  const flow = useEinsatzAnlegenFlow({
    steps: {
      images: 1,
      umgebung: 2, servername: 2, container_name: 2, port_mapping: 2,
      deployment_datum: 3, betreiber_vorname: 3, betreiber_nachname: 3, deployment_bemerkungen: 3,
    },
    items: {
      images: r => ({
        id: r.id,
        title: `${fieldText(r, 'image_name')}:${fieldText(r, 'tag')}`,
        subtitle: ctxRegistry(r),
        status: fieldLookup(r, 'status') ?? undefined,
      }),
    },
    where: { images: r => fieldLookup(r, 'status')?.key === 'aktiv' },
    initial: { deployment_datum: nowIso() },
  });

  return (
    <IntentWizardShell
      title={tx('Einsatz anlegen')}
      currentStep={step}
      onStepChange={setStep}
      forms={flow.formList}
      draftKey={flow.draftKey}
      intro={{
        description: tx('Festhalten, wo ein aktives Image in welcher Umgebung läuft.'),
        needs: [tx('Das Image'), tx('Servername und Container-Name'), tx('Port-Mapping')],
      }}
    >
      <WizardStep label={tx('Image')} description={tx('Welches aktive Image wird eingesetzt?')}>
        <EntitySelectStep
          {...flow.picks.images.select}
          {...flow.pick('images')}
          searchPlaceholder={tx('Image-Name oder Tag …')}
          emptyText={tx('Es gibt kein aktives Image. Erfasse zuerst eins über „Image erfassen“.')}
        />
      </WizardStep>

      <WizardStep label={tx('Umgebung')} description={tx('Wo und wie läuft das Image?')} needs={['images']}>
        <div className="space-y-4">
          <Bound form={flow.forms.einsaetze} name="umgebung" />
          <Bound form={flow.forms.einsaetze} name="servername" />
          <Bound form={flow.forms.einsaetze} name="container_name" />
          <Bound form={flow.forms.einsaetze} name="port_mapping" hint={tx('z. B. 8080:80')} />
          <StepNav
            onBack={() => setStep(1)}
            onNext={() => flow.validateStep(2)}
            nextStepLabel={tx('Zeitpunkt')}
          />
        </div>
      </WizardStep>

      <WizardStep label={tx('Zeitpunkt')} description={tx('Wann wird eingesetzt und wer ist verantwortlich?')}>
        <div className="space-y-4">
          <Bound form={flow.forms.einsaetze} name="deployment_datum" />
          <Bound form={flow.forms.einsaetze} name="betreiber_vorname" />
          <Bound form={flow.forms.einsaetze} name="betreiber_nachname" />
          <Bound form={flow.forms.einsaetze} name="deployment_bemerkungen" rows={3} />
          <StepNav
            onBack={() => setStep(2)}
            onNext={() => flow.validateStep(3)}
            nextStepLabel={tx('Prüfen')}
          />
        </div>
      </WizardStep>

      <WizardStep label={tx('Prüfen')}>
        {!flow.submit.done && (
          <SummaryStep
            forms={flow.formList}
            submit={flow.submit}
            variants={flow.actions}
            whatHappensNext={tx('Der Einsatz wird angelegt und der Pull des Images wird mit der aktuellen Zeit vermerkt.')}
          />
        )}
      </WizardStep>

      {flow.submit.result && (
        <SuccessStep
          result={flow.submit.result}
          forms={flow.formList}
          submit={flow.submit}
          next={[
            { label: tx('Image erfassen'), href: '#/intents/image-erfassen' },
            { label: tx('Image prüfen'), href: '#/intents/image-pruefen' },
            { label: tx('Zum Dashboard'), href: '#/' },
          ]}
        />
      )}
    </IntentWizardShell>
  );
}

function ctxRegistry(r: Parameters<typeof fieldText>[0]): string {
  return fieldText(r, 'repository_pfad');
}
