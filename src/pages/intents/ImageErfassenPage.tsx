/**
 * Image erfassen — 3-Schritt-Wizard mit Prüfen.
 * Steps: 1) Registry wählen → 2) Name, Tag und Digest → 3) Architektur, Größe, Verantwortlicher → Prüfen & anlegen.
 * Reads: registries. Writes: images (status = aktiv, sicherheitsstatus = nicht_geprueft vom Ablauf gesetzt).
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
import { useImageErfassenFlow } from '@/lib/journey/flows/ImageErfassen';
import { tx } from '@/i18n';

export default function ImageErfassenPage() {
  const [step, setStep] = useState(1);
  const flow = useImageErfassenFlow({
    steps: {
      registry: 1,
      image_name: 2, tag: 2, repository_pfad: 2, digest: 2, basis_image: 2,
      architektur: 3, groesse_mb: 3, exponierte_ports: 3, erstellt_am: 3,
      verantwortlicher_vorname: 3, verantwortlicher_nachname: 3, bemerkungen: 3,
    },
    items: {
      registry: r => ({
        id: r.id,
        title: fieldText(r, 'registry_name'),
        subtitle: [fieldLookup(r, 'registry_typ')?.label, fieldText(r, 'registry_url')].filter(Boolean).join(' · '),
      }),
    },
  });
  const form = flow.forms.images;

  return (
    <IntentWizardShell
      title={tx('Image erfassen')}
      currentStep={step}
      onStepChange={setStep}
      forms={flow.formList}
      draftKey={flow.draftKey}
      intro={{
        description: tx('Ein neues Image mit Registry, Tag und Sicherheitsstatus anlegen.'),
        needs: [tx('Registry'), tx('Image-Name und Tag'), tx('Digest (optional)')],
      }}
    >
      <WizardStep label={tx('Registry')} description={tx('Aus welcher Registry stammt das Image?')}>
        <EntitySelectStep
          {...flow.picks.registry.select}
          {...flow.pick('registry')}
          searchPlaceholder={tx('Registry suchen …')}
        />
      </WizardStep>

      <WizardStep label={tx('Image')} description={tx('Name, Tag und Digest des Images eintragen.')}>
        <div className="space-y-4">
          <Bound form={form} name="image_name" />
          <Bound form={form} name="tag" />
          <Bound form={form} name="repository_pfad" />
          <Bound form={form} name="digest" />
          <Bound form={form} name="basis_image" />
          <StepNav
            onBack={() => setStep(1)}
            onNext={() => flow.validateStep(2)}
            nextStepLabel={tx('Details')}
          />
        </div>
      </WizardStep>

      <WizardStep label={tx('Details')} description={tx('Architektur, Größe und Verantwortlichen angeben.')}>
        <div className="space-y-4">
          <Bound form={form} name="architektur" />
          <Bound form={form} name="groesse_mb" />
          <Bound form={form} name="exponierte_ports" />
          <Bound form={form} name="erstellt_am" />
          <Bound form={form} name="verantwortlicher_vorname" />
          <Bound form={form} name="verantwortlicher_nachname" />
          <Bound form={form} name="bemerkungen" rows={3} />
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
            items={[
              { key: 'status', label: tx('Status'), value: tx('Aktiv') },
              { key: 'sicherheitsstatus', label: tx('Sicherheitsstatus'), value: tx('Nicht geprüft') },
            ]}
            whatHappensNext={tx('Das Image wird als aktiv angelegt und ist noch nicht auf Schwachstellen geprüft.')}
          />
        )}
      </WizardStep>

      {flow.submit.result && (
        <SuccessStep
          result={flow.submit.result}
          forms={flow.formList}
          submit={flow.submit}
          whatHappensNext={tx('Prüfe das Image als Nächstes auf Schwachstellen oder setze es direkt ein.')}
          next={[
            { label: tx('Einsatz anlegen'), href: '#/intents/einsatz-anlegen' },
            { label: tx('Image prüfen und einstufen'), href: '#/intents/image-pruefen' },
            { label: tx('Zum Dashboard'), href: '#/' },
          ]}
        />
      )}
    </IntentWizardShell>
  );
}
