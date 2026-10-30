/* eslint-disable @typescript-eslint/no-explicit-any, @next/next/no-img-element */
import type { ReactNode } from 'react'

export type FieldType = 'text' | 'textarea' | 'number' | 'boolean' | 'select' | 'email'

export type Field = {
    name: string
    label: string
    type: FieldType
    required?: boolean
    help?: string
    lowercase?: boolean
    initial?: unknown
    // select fields get their options from another table
    options?: { table: string; value: string; label: string }
    min?: number
    validate?: (value: string) => string | null
}

export type Column = { label: string; value: (row: any) => ReactNode; align?: 'right' }

export type Resource = {
    key: string
    group: string
    title: string
    singular: string
    description: string
    table: string
    pk: string
    select: string
    orderBy: string
    ascending?: boolean
    columns: Column[]
    fields: Field[]
    canCreate?: boolean
    canEdit?: boolean
    canDelete?: boolean
    deleteWarning?: string
    extraOnUpdate?: () => Record<string, unknown>
    rowTitle?: (row: any) => string
    filter?: { param: string; column: string }
    canView?: boolean
    detail?: { select: string; keys: string[] }
}

export const fmtDate = (d?: string | null) =>
    d
        ? new Date(d).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            timeZone: 'America/New_York',
        })
        : '—'

const activeBadge = (on: boolean) => (
    <span
        className={`inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ${on ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'
            }`}
    >
        {on ? 'Active' : 'Inactive'}
    </span>
)

const clip = (s?: string | null, n = 140) => (!s ? '—' : s.length > n ? `${s.slice(0, n)}…` : s)

const statusBadge = (s: string) => (
    <span
        className={`inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ${s === 'completed'
            ? 'bg-emerald-100 text-emerald-800'
            : s === 'failed'
                ? 'bg-rose-100 text-rose-800'
                : 'bg-amber-100 text-amber-800'
            }`}
    >
        {s}
    </span>
)

export const RESOURCES: Resource[] = [
    {
        key: 'llm-providers',
        group: 'Models',
        title: 'LLM providers',
        singular: 'provider',
        description: 'Companies that supply language models.',
        table: 'llm_providers',
        pk: 'id',
        select: 'id, name, created_at, llm_models(count)',
        orderBy: 'name',
        ascending: true,
        columns: [
            { label: 'Name', value: (r) => <span className="font-semibold">{r.name}</span> },
            { label: 'Models', value: (r) => r.llm_models?.[0]?.count ?? 0, align: 'right' },
            { label: 'Added', value: (r) => fmtDate(r.created_at) },
        ],
        fields: [{ name: 'name', label: 'Name', type: 'text', required: true }],
        canCreate: true,
        canEdit: true,
        canDelete: true,
        deleteWarning: 'This provider still has models. Delete or move its models first.',
    },
    {
        key: 'llm-models',
        group: 'Models',
        title: 'LLM models',
        singular: 'model',
        description: 'Specific models, each tied to a provider.',
        table: 'llm_models',
        pk: 'id',
        select: 'id, name, provider_id, provider_model_id, is_active, created_at, llm_providers(name)',
        orderBy: 'name',
        ascending: true,
        columns: [
            { label: 'Name', value: (r) => <span className="font-semibold">{r.name}</span> },
            { label: 'Provider', value: (r) => r.llm_providers?.name ?? '—' },
            { label: 'API id', value: (r) => <span className="font-mono text-xs">{r.provider_model_id ?? '—'}</span> },
            { label: 'Status', value: (r) => activeBadge(!!r.is_active) },
            { label: 'Added', value: (r) => fmtDate(r.created_at) },
        ],
        fields: [
            { name: 'name', label: 'Name', type: 'text', required: true },
            {
                name: 'provider_id',
                label: 'Provider',
                type: 'select',
                required: true,
                options: { table: 'llm_providers', value: 'id', label: 'name' },
            },
            { name: 'provider_model_id', label: 'API model id', type: 'text', help: 'The id used when calling the provider, e.g. gemini-3.5-flash.' },
            { name: 'is_active', label: 'Active', type: 'boolean', initial: true },
        ],
        canCreate: true,
        canEdit: true,
        canDelete: true,
        deleteWarning: 'Could not delete this model.',
    },
    {
        key: 'prompt-chains',
        group: 'Prompt chains',
        title: 'Prompt chains',
        singular: 'chain',
        description: 'Named recipes for producing captions.',
        table: 'prompt_chains',
        pk: 'id',
        select: 'id, name, description, created_at, prompt_chain_steps(count)',
        orderBy: 'id',
        ascending: true,
        columns: [
            { label: 'Name', value: (r) => <span className="font-semibold">{r.name}</span> },
            { label: 'Description', value: (r) => clip(r.description) },
            {
                label: 'Steps',
                value: (r) => {
                    const n = r.prompt_chain_steps?.[0]?.count ?? 0
                    return (
                        <a
                            href={`/data/prompt-chain-steps?chain=${r.id}`}
                            className="inline-block whitespace-nowrap rounded-full bg-indigo-600 px-3 py-1 text-xs font-semibold text-white hover:bg-indigo-500"
                        >
                            View {n} {n === 1 ? 'step' : 'steps'} →
                        </a>
                    )
                },
                align: 'right',
            },
            { label: 'Added', value: (r) => fmtDate(r.created_at) },
        ],
        fields: [],
        canView: true, detail: { select: '*, prompt_chain_steps(count)', keys: ['description'] },
    },
    {
        key: 'prompt-chain-steps',
        group: 'Prompt chains',
        title: 'Chain steps',
        singular: 'step',
        description: 'The ordered steps inside each prompt chain.',
        table: 'prompt_chain_steps',
        pk: 'id',
        select: 'id, chain_id, step_order, name, instruction, created_at, prompt_chains(name), llm_models(name)',
        orderBy: 'id',
        ascending: true,
        columns: [
            { label: 'Chain', value: (r) => r.prompt_chains?.name ?? '—' },
            { label: 'Step', value: (r) => r.step_order, align: 'right' },
            { label: 'Name', value: (r) => <span className="font-semibold">{r.name}</span> },
            { label: 'Instruction', value: (r) => <span className="block max-w-md">{clip(r.instruction, 160)}</span> },
            { label: 'Model', value: (r) => r.llm_models?.name ?? '—' },
        ],
        fields: [],
        filter: { param: 'chain', column: 'chain_id' },
        rowTitle: (row) => row.prompt_chains?.name ?? '',
        canView: true, detail: { select: '*, prompt_chains(name), llm_models(name)', keys: ['instruction'] },
    },
    {
        key: 'prompt-chain-mix',
        group: 'Prompt chains',
        title: 'Chain mix',
        singular: 'mix weight',
        description: 'How much each chain is used. A chain with weight 2 is used twice as often as weight 1; 0 turns it off.',
        table: 'prompt_chain_mix',
        pk: 'chain_id',
        select: 'chain_id, weight, updated_at, prompt_chains(name)',
        orderBy: 'chain_id',
        ascending: true,
        columns: [
            { label: 'Chain', value: (r) => <span className="font-semibold">{r.prompt_chains?.name ?? r.chain_id}</span> },
            { label: 'Weight', value: (r) => r.weight, align: 'right' },
            { label: 'Updated', value: (r) => fmtDate(r.updated_at) },
        ],
        fields: [{ name: 'weight', label: 'Weight', type: 'number', required: true, min: 0, initial: 1 }],
        canEdit: true,
        extraOnUpdate: () => ({ updated_at: new Date().toISOString() }),
        rowTitle: (row) => row.prompt_chains?.name ?? '',
    },
    {
        key: 'generation-requests',
        group: 'Activity',
        title: 'Generation requests',
        singular: 'request',
        description: 'Each time a photo was sent to the model for captions.',
        table: 'generation_requests',
        pk: 'id',
        select: 'id, status, created_at, images(image_url), prompt_chains(name), llm_responses(count)',
        orderBy: 'created_at',
        columns: [
            { label: '#', value: (r) => r.id },
            {
                label: 'Photo',
                value: (r) =>
                    r.images?.image_url ? <img src={r.images.image_url} alt="" className="h-12 w-12 rounded-lg object-cover" /> : '—',
            },
            { label: 'Chain', value: (r) => r.prompt_chains?.name ?? '—' },
            { label: 'Status', value: (r) => statusBadge(r.status) },
            { label: 'Responses', value: (r) => r.llm_responses?.[0]?.count ?? 0, align: 'right' },
            { label: 'When', value: (r) => fmtDate(r.created_at) },
        ],
        fields: [],
    },
    {
        key: 'llm-responses',
        group: 'Activity',
        title: 'LLM responses',
        singular: 'response',
        description: 'What the model returned for each request.',
        table: 'llm_responses',
        pk: 'id',
        select:
            'id, request_id, response_text, prompt_tokens, completion_tokens, latency_ms, created_at, llm_models(name), prompt_chain_steps(name)',
        orderBy: 'created_at',
        columns: [
            { label: 'Response', value: (r) => <span className="block max-w-md">{clip(r.response_text, 200)}</span> },
            { label: 'Model', value: (r) => r.llm_models?.name ?? '—' },
            { label: 'Step', value: (r) => r.prompt_chain_steps?.name ?? '—' },
            { label: 'Request', value: (r) => `#${r.request_id}`, align: 'right' },
            {
                label: 'Usage',
                value: (r) =>
                    r.prompt_tokens || r.completion_tokens || r.latency_ms
                        ? `${r.prompt_tokens ?? '–'} in / ${r.completion_tokens ?? '–'} out · ${r.latency_ms ?? '–'} ms`
                        : '—',
            },
            { label: 'When', value: (r) => fmtDate(r.created_at) },
        ],
        fields: [],
        canView: true, detail: { select: '*, llm_models(name), prompt_chain_steps(name)', keys: ['response_text', 'raw_response'] },
    },
    {
        key: 'terms',
        group: 'Content',
        title: 'Terms',
        singular: 'term',
        description: 'Words the AI might not know, such as New York and campus slang, each with a definition and an example.',
        table: 'terms',
        pk: 'id',
        select: 'id, term, definition, example, created_at',
        orderBy: 'term',
        ascending: true,
        columns: [
            { label: 'Term', value: (r) => <span className="font-semibold">{r.term}</span> },
            { label: 'Definition', value: (r) => <span className="block max-w-sm">{clip(r.definition)}</span> },
            { label: 'Example', value: (r) => <span className="block max-w-sm">{clip(r.example)}</span> },
            { label: 'Added', value: (r) => fmtDate(r.created_at) },
        ],
        fields: [
            { name: 'term', label: 'Term', type: 'text', required: true },
            { name: 'definition', label: 'Definition', type: 'textarea', required: true },
            { name: 'example', label: 'Example sentence', type: 'textarea' },
        ],
        canCreate: true,
        canEdit: true,
        canDelete: true,
    },
    {
        key: 'generation-examples',
        group: 'Content',
        title: 'AI generation examples',
        singular: 'example',
        description: 'Example photo descriptions paired with ideal captions.',
        table: 'generation_examples',
        pk: 'id',
        select: 'id, image_description, example_caption, voice, chain_id, created_at, prompt_chains(name)',
        orderBy: 'id',
        ascending: true,
        columns: [
            { label: 'Photo description', value: (r) => <span className="block max-w-xs">{clip(r.image_description)}</span> },
            { label: 'Example caption', value: (r) => <span className="block max-w-xs">{clip(r.example_caption)}</span> },
            { label: 'Voice', value: (r) => r.voice ?? '—' },
            { label: 'Chain', value: (r) => r.prompt_chains?.name ?? '—' },
        ],
        fields: [
            { name: 'image_description', label: 'Photo description', type: 'textarea', required: true },
            { name: 'example_caption', label: 'Example caption', type: 'textarea', required: true },
            { name: 'voice', label: 'Voice (optional)', type: 'text', help: 'A voice key such as grumpy-local. Leave blank if it applies to any voice.' },
            {
                name: 'chain_id',
                label: 'Prompt chain (optional)',
                type: 'select',
                options: { table: 'prompt_chains', value: 'id', label: 'name' },
            },
        ],
        canCreate: true,
        canEdit: true,
        canDelete: true,
    },
    {
        key: 'allowed-signup-domains',
        group: 'Access',
        title: 'Allowed signup domains',
        singular: 'domain',
        description: 'Email domains that are allowed to sign up.',
        table: 'allowed_signup_domains',
        pk: 'id',
        select: 'id, domain, created_at',
        orderBy: 'domain',
        ascending: true,
        columns: [
            { label: 'Domain', value: (r) => <span className="font-mono font-semibold">{r.domain}</span> },
            { label: 'Added', value: (r) => fmtDate(r.created_at) },
        ],
        fields: [
            {
                name: 'domain',
                label: 'Domain',
                type: 'text',
                required: true,
                lowercase: true,
                help: 'Just the domain, like columbia.edu (no @ sign).',
                validate: (v) => (/^[a-z0-9.-]+\.[a-z]{2,}$/.test(v) ? null : 'Enter a domain like columbia.edu (no @ sign).'),
            },
        ],
        canCreate: true,
        canEdit: true,
        canDelete: true,
    },
    {
        key: 'whitelisted-emails',
        group: 'Access',
        title: 'Whitelisted emails',
        singular: 'email',
        description: 'Individual email addresses that are approved to sign up.',
        table: 'whitelisted_emails',
        pk: 'id',
        select: 'id, email, note, created_at',
        orderBy: 'created_at',
        columns: [
            { label: 'Email', value: (r) => <span className="font-semibold">{r.email}</span> },
            { label: 'Note', value: (r) => clip(r.note) },
            { label: 'Added', value: (r) => fmtDate(r.created_at) },
        ],
        fields: [
            {
                name: 'email',
                label: 'Email address',
                type: 'email',
                required: true,
                lowercase: true,
                validate: (v) => (/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v) ? null : 'Enter a valid email address.'),
            },
            { name: 'note', label: 'Note (optional)', type: 'text', help: 'Why this person is on the list.' },
        ],
        canCreate: true,
        canEdit: true,
        canDelete: true,
    },
]

export function getResource(key: string) {
    return RESOURCES.find((r) => r.key === key)
}

export function groupedResources() {
    const groups: { group: string; items: { key: string; title: string; description: string }[] }[] = []
    for (const r of RESOURCES) {
        let g = groups.find((x) => x.group === r.group)
        if (!g) {
            g = { group: r.group, items: [] }
            groups.push(g)
        }
        g.items.push({ key: r.key, title: r.title, description: r.description })
    }
    return groups
}