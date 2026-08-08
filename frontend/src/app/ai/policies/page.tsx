'use client'

import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { CardWatermark } from '@/components/ui/card-watermark'
import { Icons } from '@/components/ui/icons'
import { PolicyCard, type Policy } from '@/components/ai/policies/PolicyCard'
import { PolicyDetailModal } from '@/components/ai/policies/PolicyDetailModal'
import { PolicyEditModal } from '@/components/ai/policies/PolicyEditModal'
import { CreateWithAI } from '@/components/ai/policies/CreateWithAI'
import { PermissionMatrixTab } from '@/components/ai/policies/PermissionMatrixTab'
import { StructuredBuilder } from '@/components/ai/policies/StructuredBuilder'

// ============================================================================
// Demo Data (Customized for Sales Intelligence & Lead Routing)
// ============================================================================
const DEMO_POLICIES: Policy[] = [
  {
    id: 'policy-comp-001',
    name: 'PDPA & GDPR Consent Gate',
    description: 'Halt lead processing if explicit marketing opt-in consent is missing.',
    natural_language: 'If a lead has not explicitly opted in for marketing communications, flag as a strict compliance risk and route immediately to the exception workbench.',
    summary: 'Enforces strict data privacy compliance before executing SQL write-backs.',
    policy_type: 'logical',
    dsl: { 
      conditions: [{ field: 'opt_in_status', operator: 'equals', value: 'false' }], 
      actions: [{ type: 'halt_and_quarantine' }], 
      match_mode: 'all' 
    },
    refined_instruction: null,
    ai_instruction: 'WHEN opt_in_status = false THEN halt_and_quarantine',
    entity_name: 'lead',
    is_active: true,
    priority: 1,
    tags: ['compliance', 'pdpa', 'legal'],
    execution_count: 342,
    last_executed_at: new Date(Date.now() - 15 * 60000).toISOString(),
    created_at: new Date(Date.now() - 60 * 86400000).toISOString(),
    updated_at: new Date(Date.now() - 2 * 3600000).toISOString(),
  },
  {
    id: 'policy-rout-002',
    name: 'Enterprise AE Lead Routing',
    description: 'Route high-value targets (ACV > $50,000) directly to Enterprise AEs.',
    natural_language: 'If a lead has an Annual Contract Value exceeding $50,000 and matches our ICP threshold, assign them immediately to the Enterprise Account Executive queue.',
    summary: 'Prioritizes high-value pipeline generation for top-tier sales reps.',
    policy_type: 'natural_language',
    dsl: null,
    refined_instruction: 'On lead capture: if ACV > 50000 AND icp_fit_score >= 75, route to Enterprise AE queue.',
    ai_instruction: 'On lead capture: if ACV > 50000 AND icp_fit_score >= 75, route to Enterprise AE queue.',
    entity_name: 'lead',
    is_active: true,
    priority: 5,
    tags: ['routing', 'sales', 'enterprise'],
    execution_count: 856,
    last_executed_at: new Date(Date.now() - 5 * 60000).toISOString(),
    created_at: new Date(Date.now() - 45 * 86400000).toISOString(),
    updated_at: new Date(Date.now() - 24 * 3600000).toISOString(),
  },
  {
    id: 'policy-data-003',
    name: 'Global Deduplication Check',
    description: 'Prevent database pollution by halting duplicate email entries.',
    natural_language: 'Before writing a lead to the buying group table, check the existing SQL schema. If the email already exists, halt the operation and merge records.',
    summary: 'Maintains zero database pollution by intercepting duplicate leads.',
    policy_type: 'logical',
    dsl: { 
      conditions: [{ field: 'email_exists_in_db', operator: 'equals', value: 'true' }], 
      actions: [{ type: 'halt_for_merge' }], 
      match_mode: 'all' 
    },
    refined_instruction: null,
    ai_instruction: 'WHEN email_exists_in_db = true THEN halt_for_merge',
    entity_name: 'lead',
    is_active: true,
    priority: 2,
    tags: ['data-integrity', 'dedupe'],
    execution_count: 1205,
    last_executed_at: new Date(Date.now() - 2 * 60000).toISOString(),
    created_at: new Date(Date.now() - 90 * 86400000).toISOString(),
    updated_at: new Date(Date.now() - 48 * 3600000).toISOString(),
  },
  {
    id: 'policy-rout-004',
    name: 'Competitor Domain Blocking',
    description: 'Automatically disqualify leads registering with known competitor email domains.',
    natural_language: 'If a lead registers using an email domain belonging to a direct competitor, automatically flag them as disqualified and do not route to sales.',
    summary: 'Prevents IP leakage and wasted sales resources on competitors.',
    policy_type: 'natural_language',
    dsl: null,
    refined_instruction: 'On lead capture: if email_domain IN competitor_list, update status to disqualified.',
    ai_instruction: 'On lead capture: if email_domain IN competitor_list, update status to disqualified.',
    entity_name: 'lead',
    is_active: true,
    priority: 3,
    tags: ['security', 'disqualification'],
    execution_count: 67,
    last_executed_at: new Date(Date.now() - 4 * 3600000).toISOString(),
    created_at: new Date(Date.now() - 30 * 86400000).toISOString(),
    updated_at: new Date(Date.now() - 12 * 3600000).toISOString(),
  },
  {
    id: 'policy-rout-005',
    name: 'Mid-Market Velocity Routing',
    description: 'Auto-assign standard leads to the round-robin SDR queue.',
    natural_language: 'If a lead falls below the Enterprise ACV threshold but maintains a passing ICP score, drop them into the standard SDR round-robin for immediate outreach.',
    summary: 'Ensures rapid response times for standard pipeline leads.',
    policy_type: 'logical',
    dsl: { 
      conditions: [
        { field: 'acv', operator: 'less_than', value: '50000' },
        { field: 'icp_fit_score', operator: 'greater_than', value: '74' }
      ], 
      actions: [{ type: 'route_to_sdr_round_robin' }], 
      match_mode: 'all' 
    },
    refined_instruction: null,
    ai_instruction: 'WHEN acv < 50000 AND icp_fit_score > 74 THEN route_to_sdr_round_robin',
    entity_name: 'lead',
    is_active: false,
    priority: 10,
    tags: ['routing', 'sales', 'velocity'],
    execution_count: 0,
    last_executed_at: null,
    created_at: new Date(Date.now() - 5 * 86400000).toISOString(),
    updated_at: new Date(Date.now() - 5 * 86400000).toISOString(),
  },
]

// ============================================================================
// Animation Variants
// ============================================================================
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.05 },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
}

// ============================================================================
// Types & Tabs
// ============================================================================
type TabType = 'policies' | 'create-ai' | 'structured' | 'matrix'
type FilterType = 'all' | 'active' | 'inactive' | 'logical' | 'natural_language'
type SortType = 'newest' | 'oldest' | 'priority' | 'name' | 'executions'

const TABS = [
  { id: 'policies' as TabType, label: 'Policies', Icon: Icons.layers },
  { id: 'create-ai' as TabType, label: 'Create with AI', Icon: Icons.sparkles },
  { id: 'structured' as TabType, label: 'Structured Builder', Icon: Icons.grid },
  { id: 'matrix' as TabType, label: 'Permission Matrix', Icon: Icons.table },
]

// ============================================================================
// Page Component
// ============================================================================
export default function AIPoliciesPage() {
  const [icpThreshold, setIcpThreshold] = useState(75)

  useEffect(() => {
    fetch('http://localhost:8000/api/icp-config')
      .then(res => res.json())
      .then(data => setIcpThreshold(data.threshold_score))
      .catch(err => console.error("Database connection failed:", err))
  }, [])

  const saveIcpToDatabase = async (newValue: number) => {
    try {
      await fetch('http://localhost:8000/api/icp-config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ threshold_score: newValue })
      })
    } catch (error) {
      console.error('Failed to update database:', error)
    }
  }

  const [policies, setPolicies] = useState<Policy[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<TabType>('policies')
  
  const [selectedPolicy, setSelectedPolicy] = useState<Policy | null>(null)
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false)
  const [editingPolicy, setEditingPolicy] = useState<Policy | null>(null)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  
  const [filter, setFilter] = useState<FilterType>('all')
  const [sortBy, setSortBy] = useState<SortType>('newest')
  const [searchQuery, setSearchQuery] = useState('')

  const [structuredDSL, setStructuredDSL] = useState<{conditions: Array<{field: string; operator: string; value: string}>; actions: Array<{type: string; value?: string}>; match_mode: 'all' | 'any'} | null>(null)
  const [structuredName, setStructuredName] = useState('')
  const [isSavingStructured, setIsSavingStructured] = useState(false)

  const loadPolicies = useCallback(async () => {
    setIsLoading(true)
    try {
      const response = await fetch('http://localhost:8000/api/policies')
      if (response.ok) {
        const realData = await response.json()
        setPolicies(realData)
      } else {
        setPolicies(DEMO_POLICIES)
      }
    } catch (error) {
      console.error('Failed to fetch real policies, falling back to demo data:', error)
      setPolicies(DEMO_POLICIES)
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    loadPolicies()
  }, [loadPolicies])

  const handleCardClick = useCallback((policy: Policy) => {
    setSelectedPolicy(policy)
    setIsDetailModalOpen(true)
  }, [])

  const handleEditFromDetail = useCallback((policy: Policy) => {
    setEditingPolicy(policy)
    setIsEditModalOpen(true)
  }, [])

  const handleSavePolicy = useCallback(async () => {
    loadPolicies()
  }, [loadPolicies])

  const togglePolicyStatus = useCallback(async (id: string, isActive: boolean) => {
    setPolicies(prev => prev.map(p => p.id === id ? { ...p, is_active: isActive } : p))
  }, [])

  const deletePolicy = useCallback(async (id: string) => {
    setPolicies(prev => prev.filter(p => p.id !== id))
  }, [])

  const handlePolicyCreate = async (policyData: {
    name: string
    description: string
    naturalLanguage: string
    policyType: 'logical' | 'natural_language'
    dsl: Policy['dsl']
    refinedInstruction: string | null
    entityName: string | null
    tags: string[]
    priority: number
  }) => {
    const newPolicy: Policy = {
      id: `user-${Date.now()}`,
      name: policyData.name,
      description: policyData.description,
      naturalLanguage: policyData.naturalLanguage,
      summary: policyData.description,
      policy_type: policyData.policyType,
      dsl: policyData.dsl,
      refined_instruction: policyData.refinedInstruction,
      ai_instruction: policyData.naturalLanguage,
      entity_name: policyData.entityName,
      is_active: true,
      priority: policyData.priority,
      tags: policyData.tags,
      execution_count: 0,
      last_executed_at: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }
    setPolicies(prev => [newPolicy, ...prev])
    setActiveTab('policies')
  }

  const filteredPolicies = policies
    .filter((policy) => {
      if (filter === 'active' && !policy.is_active) return false
      if (filter === 'inactive' && policy.is_active) return false
      if (filter === 'logical' && policy.policy_type !== 'logical') return false
      if (filter === 'natural_language' && policy.policy_type !== 'natural_language') return false

      if (searchQuery) {
        const query = searchQuery.toLowerCase()
        return (
          policy.name.toLowerCase().includes(query) ||
          policy.description.toLowerCase().includes(query) ||
          policy.natural_language.toLowerCase().includes(query) ||
          policy.tags.some((tag) => tag.toLowerCase().includes(query))
        )
      }
      return true
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'newest': return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        case 'oldest': return new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
        case 'priority': return a.priority - b.priority
        case 'name': return a.name.localeCompare(b.name)
        case 'executions': return b.execution_count - a.execution_count
        default: return 0
      }
    })

  const stats = {
    total: policies.length,
    active: policies.filter((p) => p.is_active).length,
    structured: policies.filter((p) => p.policy_type === 'logical').length,
    natural: policies.filter((p) => p.policy_type === 'natural_language').length,
  }

  return (
    <motion.div
      className="space-y-6"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Header */}
      <motion.div variants={itemVariants} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-display-3 font-bold tracking-tight text-brand-navy lg:text-display-2">
            AI Policies
          </h1>
          <p className="mt-1 text-lg text-muted-foreground">
            Define business rules in natural language. The AI determines the best format.
          </p>
        </div>
        <Button
          variant="gradient"
          onClick={() => setActiveTab('create-ai')}
          className={activeTab !== 'policies' ? 'opacity-50' : ''}
        >
          <Icons.plus className="mr-2 h-4 w-4" />
          Create Policy
        </Button>
      </motion.div>

      {/* ICP Threshold Slider Control */}
      <motion.div variants={itemVariants}>
        <Card className="bg-white border-brand-cornflower/20 shadow-sm">
          <CardContent className="p-4 sm:p-6 flex flex-col sm:flex-row items-center gap-6">
            <div className="flex-1 w-full">
              <div className="flex justify-between items-center mb-2">
                <label htmlFor="icp-slider" className="text-sm font-semibold text-brand-navy">
                  ICP Threshold Score
                </label>
                <span className="text-lg font-bold text-brand-cornflower bg-brand-cornflower/10 px-3 py-1 rounded-lg">
                  {icpThreshold}
                </span>
              </div>
              <p className="text-xs text-muted-foreground mb-4">
                Adjust the minimum score required for a lead to match your Ideal Customer Profile. This saves directly to the database.
              </p>
              <input
                id="icp-slider"
                type="range"
                min="0"
                max="100"
                value={icpThreshold ?? 75}
                onChange={(e) => setIcpThreshold(Number(e.target.value))}
                onMouseUp={(e) => {
                    console.log("Slider released! Sending value:", e.currentTarget.value);
                    saveIcpToDatabase(Number(e.currentTarget.value));
                }}
                className="w-full h-3 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-brand-navy hover:accent-brand-cornflower transition-all"
              />
            </div>
            <div className="hidden sm:flex h-16 w-16 items-center justify-center rounded-full bg-brand-navy/5">
              <Icons.settings className="h-8 w-8 text-brand-navy/50" />
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Tabs */}
      <motion.div variants={itemVariants}>
        <div className="flex gap-1 p-1.5 bg-gray-100 rounded-xl">
          {TABS.map((tab) => (
            <motion.button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                'relative flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors',
                activeTab === tab.id
                  ? 'text-brand-navy'
                  : 'text-muted-foreground hover:text-foreground'
              )}
              whileHover={{ scale: activeTab === tab.id ? 1 : 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              {activeTab === tab.id && (
                <motion.div
                  layoutId="activeTab"
                  className="absolute inset-0 bg-white rounded-lg shadow-sm"
                  transition={{ type: 'spring', stiffness: 500, damping: 35 }}
                />
              )}
              <span className="relative z-10 flex items-center gap-2">
                <tab.Icon className="h-4 w-4" />
                {tab.label}
              </span>
            </motion.button>
          ))}
        </div>
      </motion.div>

      {/* Tab Content */}
      <AnimatePresence mode="popLayout">
        {activeTab === 'policies' && (
          <motion.div
            key="policies-tab"
            initial={false}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.15 }}
            className="space-y-6"
          >
            {/* Stats Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[
                { value: stats.total, label: 'Total Policies', icon: Icons.layers, bg: 'bg-brand-navy/10', color: 'text-brand-navy' },
                { value: stats.active, label: 'Active', icon: Icons.check, bg: 'bg-emerald-100', color: 'text-emerald-600' },
                { value: stats.structured, label: 'Structured', icon: Icons.grid, bg: 'bg-blue-100', color: 'text-blue-600' },
                { value: stats.natural, label: 'Natural Language', icon: Icons.brain, bg: 'bg-purple-100', color: 'text-purple-600' },
              ].map((stat) => (
                <motion.div 
                  key={stat.label}
                  className="bg-white rounded-xl border border-gray-200 p-4 hover:border-gray-300 hover:shadow-md transition-all cursor-default"
                  whileHover={{ y: -2, boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                >
                  <div className="flex items-center gap-3">
                    <motion.div 
                      className={cn('p-2 rounded-lg', stat.bg)}
                      whileHover={{ scale: 1.1, rotate: 5 }}
                      transition={{ type: 'spring', stiffness: 400 }}
                    >
                      <stat.icon className={cn('h-5 w-5', stat.color)} />
                    </motion.div>
                    <div>
                      <p className={cn('text-2xl font-bold', stat.color)}>
                        {stat.value}
                      </p>
                      <p className="text-xs text-muted-foreground">{stat.label}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Filters & Search */}
            <motion.div variants={itemVariants} className="flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1">
                <Icons.search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search policies..."
                  className={cn(
                    'w-full pl-10 pr-4 py-2.5 rounded-lg border border-input bg-white',
                    'text-sm focus:outline-none focus:ring-2 focus:ring-brand-cornflower/50'
                  )}
                />
              </div>

              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground whitespace-nowrap">Filter:</span>
                <select
                  value={filter}
                  onChange={(e) => setFilter(e.target.value as FilterType)}
                  className="px-3 py-2.5 rounded-lg border border-input bg-white text-sm focus:outline-none focus:ring-2 focus:ring-brand-cornflower/50"
                >
                  <option value="all">All</option>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                  <option value="logical">Structured</option>
                  <option value="natural_language">Natural Language</option>
                </select>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground whitespace-nowrap">Sort:</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortType)}
                  className="px-3 py-2.5 rounded-lg border border-input bg-white text-sm focus:outline-none focus:ring-2 focus:ring-brand-cornflower/50"
                >
                  <option value="newest">Newest</option>
                  <option value="oldest">Oldest</option>
                  <option value="priority">Priority</option>
                  <option value="name">Name</option>
                  <option value="executions">Most Used</option>
                </select>
              </div>
            </motion.div>

            {/* Policy Grid */}
            <motion.div variants={itemVariants}>
              {isLoading ? (
                <div className="flex items-center justify-center py-16">
                  <Icons.loader className="h-8 w-8 animate-spin text-brand-cornflower" />
                </div>
              ) : filteredPolicies.length === 0 ? (
                <Card className="relative overflow-hidden">
                  <CardWatermark opacity={3} scale={1} />
                  <CardContent className="relative z-10 flex flex-col items-center justify-center py-16 text-center">
                    <div className={cn(
                      'mb-4 flex h-16 w-16 items-center justify-center rounded-2xl',
                      'bg-gradient-to-br from-brand-cornflower/20 to-brand-purple/20'
                    )}>
                      <Icons.brain className="h-8 w-8 text-brand-cornflower" strokeWidth={1.5} />
                    </div>
                    <h3 className="font-display text-lg font-semibold text-brand-navy">
                      {searchQuery || filter !== 'all' ? 'No matching policies' : 'No policies yet'}
                    </h3>
                    <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                      {searchQuery || filter !== 'all'
                        ? 'Try adjusting your search or filter criteria.'
                        : 'Create your first AI policy using natural language.'}
                    </p>
                    <Button
                      variant="gradient"
                      className="mt-6"
                      onClick={() => setActiveTab('create-ai')}
                    >
                      <Icons.sparkles className="mr-2 h-4 w-4" />
                      Create with AI
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {filteredPolicies.map((policy) => (
                    <PolicyCard
                      key={policy.id}
                      policy={policy}
                      onClick={handleCardClick}
                    />
                  ))}
                </div>
              )}
            </motion.div>
          </motion.div>
        )}

        {activeTab === 'create-ai' && (
          <motion.div
            key="create-ai-tab"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.15 }}
          >
            <Card className="relative overflow-hidden">
              <CardWatermark opacity={2} scale={1} />
              <CardContent className="relative z-10 py-8">
                <CreateWithAI
                  onPolicyCreate={handlePolicyCreate}
                  onCancel={() => setActiveTab('policies')}
                />
              </CardContent>
            </Card>
          </motion.div>
        )}

        {activeTab === 'structured' && (
          <motion.div
            key="structured-tab"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.15 }}
          >
            <Card className="relative overflow-hidden">
              <CardWatermark opacity={2} scale={1} />
              <CardContent className="relative z-10 py-8">
                <div className="max-w-3xl mx-auto">
                  <div className="text-center mb-8">
                    <h2 className="text-xl font-bold text-brand-navy mb-2">
                      Structured Rule Builder
                    </h2>
                    <p className="text-muted-foreground">
                      Visually build rules with conditions and actions
                    </p>
                  </div>
                  <div className="mb-6">
                    <label className="block text-sm font-medium text-foreground mb-1.5">Rule Name *</label>
                    <input
                      type="text"
                      value={structuredName}
                      onChange={(e) => setStructuredName(e.target.value)}
                      placeholder="e.g., Auto-Approve Low Value Items"
                      className="w-full px-4 py-2.5 rounded-lg border border-gray-200 text-base focus:outline-none focus:ring-2 focus:ring-brand-cornflower/50"
                    />
                  </div>
                  <StructuredBuilder
                    onChange={(dsl) => setStructuredDSL(dsl)}
                  />
                  <div className="flex justify-center gap-3 mt-8">
                    <Button variant="ghost" onClick={() => setActiveTab('policies')}>
                      Cancel
                    </Button>
                    <Button
                      variant="gradient"
                      disabled={!structuredDSL || structuredDSL.conditions.length === 0 || !structuredName.trim() || isSavingStructured}
                      onClick={async () => {
                        if (!structuredDSL || !structuredName.trim()) return
                        setIsSavingStructured(true)
                        try {
                          await handlePolicyCreate({
                            name: structuredName.trim(),
                            description: '',
                            naturalLanguage: `Structured rule: ${structuredName}`,
                            policyType: 'logical',
                            dsl: {
                              conditions: structuredDSL.conditions.map(c => ({ field: c.field, operator: c.operator, value: c.value })),
                              actions: structuredDSL.actions.map(a => ({ type: a.type, value: a.value })),
                              match_mode: structuredDSL.match_mode,
                            },
                            refinedInstruction: null,
                            entityName: null,
                            tags: ['structured'],
                            priority: 50,
                          })
                          setStructuredName('')
                          setStructuredDSL(null)
                        } finally {
                          setIsSavingStructured(false)
                        }
                      }}
                    >
                      {isSavingStructured ? (
                        <><Icons.loader className="mr-2 h-4 w-4 animate-spin" />Saving...</>
                      ) : (
                        <><Icons.check className="mr-2 h-4 w-4" />Save Policy</>
                      )}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {activeTab === 'matrix' && (
          <motion.div
            key="matrix-tab"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.15 }}
          >
            <PermissionMatrixTab />
          </motion.div>
        )}
      </AnimatePresence>

      <PolicyDetailModal
        policy={selectedPolicy}
        isOpen={isDetailModalOpen}
        onClose={() => {
          setIsDetailModalOpen(false)
          setSelectedPolicy(null)
        }}
        onEdit={handleEditFromDetail}
        onToggleStatus={(id, isActive) => {
          togglePolicyStatus(id, isActive)
          setIsDetailModalOpen(false)
        }}
        onDelete={(id) => {
          deletePolicy(id)
          setIsDetailModalOpen(false)
        }}
      />

      <PolicyEditModal
        policy={editingPolicy}
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false)
          setEditingPolicy(null)
        }}
        onSave={handleSavePolicy}
      />
    </motion.div>
  )
}