/**
 * Image prüfen und einstufen — 4-Schritt-Wizard.
 * Steps: 1) Image wählen → 2) Sicherheitsstatus und Status setzen → 3) Bemerkung ergänzen → 4) Prüfen & speichern.
 * Reads: images. Writes: images (updateImagesEntry via flow.submit; optional „als veraltet markieren“).
 * Composes: IntentWizardShell, EntitySelectStep, Bound, StepNav, SummaryStep, SuccessStep.
 */
import { useState } from 'react';
import { IntentWizardShell, WizardStep } from '@/components/blocks/IntentWizardShell';
import { EntitySelectStep } from '@/components/blocks/EntitySelectStep';
import { Bound } from '@/components/blocks/Bound';
import { StepNav } from '@/components/blocks/StepNav';
import { SummaryStep } from '@/components/blocks/SummaryStep';
import { SuccessStep } from '@/components/blocks/SuccessStep';
import { fieldText, fieldLookup } from '@/lib/journey';
import { useImagePruefenFlow } from '@/lib/journey/flows/ImagePruefen';
import { tx } from '@/i18n';

export default function ImagePruefenPage() {
  const [step, setStep] = useState(1);
  const flow = useImagePruefenFlow({
    steps: { images: 1, sicherheitsstatus: 2, status: 2, bemerkungen: 3 },
    items: {
      images: r => ({
        id: r.id,
        title: `${fieldText(r, 'image_name')}${fieldText(r, 'tag') ? `:${fieldText(r, 'tag')}` : ''}`,
        subtitle: [fieldLookup(r, 'status')?.label, fieldLookup(r, 'sicherheitsstatus')?.label].filter(Boolean).join(' · '),
      }),
    },
  });

  return (
    <IntentWizardShell
      title={tx('Image prüfen')}
      currentStep={step}
      onStepChange={setStep}
      forms={flow.formList}
      draftKey={flow.draftKey}
      intro={{
        description: tx('Ein Image nach der Sicherheitsprüfung einstufen und bei Bedarf als veraltet markieren.'),
        needs: [tx('Das Ergebnis der Sicherheitsprüfung')],
      }}
    >
      <WizardStep label={tx('Image')} description={tx('Welches Image hast du geprüft?')}>
        <EntitySelectStep
          {...flow.picks.images.select}
          {...flow.pick('images')}
          searchPlaceholder={tx('Image-Name suchen …')}
        />
      </WizardStep>
      <WizardStep label={tx('Einstufung')} description={tx('Setze Sicherheitsstatus und Status des Images.')} needs={['images']}>
        <div className="space-y-4">
          <Bound form={flow.forms.images} name="sicherheitsstatus" />
          <Bound form={flow.forms.images} name="status" />
          <StepNav
            onBack={() => setStep(1)}
            onNext={() => flow.validateStep(2)}
            nextStepLabel={tx('Bemerkung')}
          />
        </div>
      </WizardStep>
      <WizardStep label={tx('Bemerkung')} description={tx('Halte fest, was bei der Prüfung aufgefallen ist.')}>
        <div className="space-y-4">
          <Bound form={flow.forms.images} name="bemerkungen" rows={4} />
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
            whatHappensNext={tx('Das Image wird mit der neuen Einstufung gespeichert.')}
          />
        )}
      </WizardStep>
      {flow.submit.result && (
        <SuccessStep
          result={flow.submit.result}
          forms={flow.formList}
          submit={flow.submit}
          undo={flow.undo}
          next={[
            { label: tx('Weiteres Image erfassen'), href: '#/intents/image-erfassen' },
            { label: tx('Einsatz anlegen'), href: '#/intents/einsatz-anlegen' },
            { label: tx('Zum Dashboard'), href: '#/' },
          ]}
        />
      )}
    </IntentWizardShell>
  );
}
