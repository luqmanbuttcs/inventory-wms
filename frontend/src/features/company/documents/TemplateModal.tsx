import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import type { z } from 'zod'
import { Checkbox } from '@/components/form/Checkbox'
import { FormField } from '@/components/form/FormField'
import { SelectInput } from '@/components/form/SelectInput'
import { TextArea } from '@/components/form/TextArea'
import { TextInput } from '@/components/form/TextInput'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import type { CompanyBranding, DocumentTemplate } from '@/types/workspace'
import { toOptions } from '@/utils/options'
import { PAPER_SIZE_LABELS, TEMPLATE_DOCUMENT_LABELS, TEMPLATE_LAYOUT_LABELS } from '../companyOptions'
import { DocumentPreview, type PreviewCompany } from '../components/DocumentPreview'
import { templateSchema } from './documentSettingsSchema'

/**
 * Customise one document template with a live preview beside the form.
 * "Apply" puts the change into the page's form; the page's Save button stores everything together.
 * With readOnly, the modal only shows the preview.
 */
interface TemplateModalProps {
  template: DocumentTemplate | null
  readOnly: boolean
  company: PreviewCompany
  branding: CompanyBranding
  documentNumber?: string
  onApply: (template: DocumentTemplate) => void
  onClose: () => void
}

export function TemplateModal(props: TemplateModalProps) {
  const title = props.template
    ? `${props.readOnly ? 'Preview' : 'Customise'}: ${TEMPLATE_DOCUMENT_LABELS[props.template.documentType]}`
    : ''
  return (
    <Modal open={props.template !== null} onClose={props.onClose} size="xl" title={title}>
      {props.template &&
        (props.readOnly ? <PreviewOnly {...props} template={props.template} /> : <TemplateForm {...props} template={props.template} />)}
    </Modal>
  )
}

function PreviewOnly({ template, company, branding, documentNumber, onClose }: TemplateModalProps & { template: DocumentTemplate }) {
  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-lg bg-surface-low p-4">
        <DocumentPreview
          documentType={template.documentType}
          template={template}
          company={company}
          branding={branding}
          documentNumber={documentNumber}
        />
      </div>
      <div className="flex justify-end">
        <Button variant="secondary" onClick={onClose}>
          Close
        </Button>
      </div>
    </div>
  )
}

function TemplateForm({
  template,
  company,
  branding,
  documentNumber,
  onApply,
  onClose,
}: TemplateModalProps & { template: DocumentTemplate }) {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<z.input<typeof templateSchema>, unknown, z.output<typeof templateSchema>>({
    resolver: zodResolver(templateSchema),
    defaultValues: template,
  })
  const live = { ...template, ...useWatch({ control }) } as DocumentTemplate

  // Not a <form>: this modal opens inside the page's own form, and forms can't be nested in HTML.
  const apply = handleSubmit((values) => {
    onApply(values)
    onClose()
  })

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="flex flex-col gap-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Layout" htmlFor="tpl-layout">
            <SelectInput id="tpl-layout" options={toOptions(TEMPLATE_LAYOUT_LABELS)} {...register('layout')} />
          </FormField>
          <FormField label="Paper size" htmlFor="tpl-paper">
            <SelectInput id="tpl-paper" options={toOptions(PAPER_SIZE_LABELS)} {...register('paperSize')} />
          </FormField>
        </div>
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-1 text-label-md">Show on the document</legend>
          <Checkbox label="Company logo" {...register('showLogo')} />
          <Checkbox label="NTN and STRN (required on sales tax invoices)" {...register('showTaxNumbers')} />
          <Checkbox label="Signature line" {...register('showSignature')} />
        </fieldset>
        <FormField label="Terms & conditions" htmlFor="tpl-terms" error={errors.terms?.message}>
          <TextArea id="tpl-terms" rows={3} hasError={!!errors.terms} {...register('terms')} />
        </FormField>
        <FormField label="Footer note" htmlFor="tpl-footer" error={errors.footerNote?.message}>
          <TextInput id="tpl-footer" hasError={!!errors.footerNote} {...register('footerNote')} />
        </FormField>
        <div className="flex justify-end gap-3 border-t border-outline-variant pt-4">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={apply}>Apply</Button>
        </div>
      </div>
      <div className="rounded-lg bg-surface-low p-4" aria-label="Live preview">
        <DocumentPreview
          documentType={template.documentType}
          template={live}
          company={company}
          branding={branding}
          documentNumber={documentNumber}
        />
      </div>
    </div>
  )
}
