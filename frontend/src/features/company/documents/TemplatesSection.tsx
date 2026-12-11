import { useState } from 'react'
import { useFormContext, useWatch } from 'react-hook-form'
import { Eye, FileText, SlidersHorizontal } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { SectionCard } from '@/components/ui/SectionCard'
import type { CompanyBranding, DocumentTemplate, TemplateDocumentType } from '@/types/workspace'
import { PAPER_SIZE_LABELS, TEMPLATE_DOCUMENT_LABELS, TEMPLATE_LAYOUT_LABELS } from '../companyOptions'
import type { PreviewCompany } from '../components/DocumentPreview'
import type { DocumentSettingsInput, DocumentSettingsValues } from './documentSettingsSchema'
import { TemplateModal } from './TemplateModal'

/** One card per printable document, with Preview and Customise buttons. */
interface TemplatesSectionProps {
  company: PreviewCompany
  branding: CompanyBranding
  /** Next document number per type, from the numbering rules. */
  documentNumbers: Partial<Record<TemplateDocumentType, string>>
  canEdit: boolean
}

export function TemplatesSection({ company, branding, documentNumbers, canEdit }: TemplatesSectionProps) {
  const { control, setValue } = useFormContext<DocumentSettingsInput, unknown, DocumentSettingsValues>()
  const templates = (useWatch({ control, name: 'templates' }) ?? []) as DocumentTemplate[]
  const [open, setOpen] = useState<{ template: DocumentTemplate; readOnly: boolean } | null>(null)

  function applyTemplate(updated: DocumentTemplate) {
    const index = templates.findIndex((template) => template.documentType === updated.documentType)
    setValue(`templates.${index}`, updated, { shouldDirty: true })
  }

  return (
    <SectionCard
      title="Document Templates"
      description="How purchase orders, invoices, challans and receipts look when printed or sent as PDF."
    >
      <ul className="grid gap-3 md:grid-cols-2">
        {templates.map((template) => (
          <li key={template.documentType} className="flex flex-col gap-3 rounded-lg border border-outline-variant p-4">
            <div className="flex items-start gap-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-surface-container text-primary">
                <FileText className="size-4" aria-hidden="true" />
              </span>
              <div>
                <p className="text-label-lg">{TEMPLATE_DOCUMENT_LABELS[template.documentType]}</p>
                <p className="text-body-sm text-on-surface-variant">
                  {TEMPLATE_LAYOUT_LABELS[template.layout].split(' (')[0]} layout • {PAPER_SIZE_LABELS[template.paperSize]}
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="ghost"
                leftIcon={<Eye className="size-3.5" aria-hidden="true" />}
                onClick={() => setOpen({ template, readOnly: true })}
              >
                Preview
              </Button>
              {canEdit && (
                <Button
                  size="sm"
                  variant="secondary"
                  leftIcon={<SlidersHorizontal className="size-3.5" aria-hidden="true" />}
                  onClick={() => setOpen({ template, readOnly: false })}
                >
                  Customise
                </Button>
              )}
            </div>
          </li>
        ))}
      </ul>
      <TemplateModal
        template={open?.template ?? null}
        readOnly={open?.readOnly ?? true}
        company={company}
        branding={branding}
        documentNumber={open ? documentNumbers[open.template.documentType] : undefined}
        onApply={applyTemplate}
        onClose={() => setOpen(null)}
      />
    </SectionCard>
  )
}
