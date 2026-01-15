/**
 * Lyzr Sales Deck Generator
 *
 * Enterprise SaaS application for generating customized AI sales packages
 * with customer intelligence, pain point analysis, agent matching, and sales content.
 */

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Loader2, FileText, Download, Mail, Building2, TrendingUp, Target, Users, Sparkles, AlertCircle, CheckCircle2, ExternalLink } from 'lucide-react'
import { callAIAgent } from '@/utils/aiAgent'
import type { NormalizedAgentResponse } from '@/utils/aiAgent'

// =============================================================================
// AGENT IDS (from workflow)
// =============================================================================

const SALES_ORCHESTRATOR_ID = '6968834f55d255804bb17793'

// =============================================================================
// TypeScript Interfaces (from ACTUAL test responses)
// =============================================================================

interface NewsItem {
  title: string
  summary: string
  date: string
}

interface DecisionMaker {
  name: string
  title: string
  linkedin: string
}

interface CustomerIntelligence {
  company_name: string
  business_model: string
  industry: string
  company_size: string
  tech_stack: string[]
  recent_news: NewsItem[]
  key_decision_makers: DecisionMaker[]
  market_position: string
  competitors: string[]
}

interface PainPoint {
  pain_point: string
  severity: string
  description: string
}

interface BusinessPressure {
  pressure: string
  impact: string
}

interface PainPoints {
  industry: string
  primary_pain_points: PainPoint[]
  business_pressures: BusinessPressure[]
  operational_challenges: string[]
  technology_gaps: string[]
  competitive_threats: string[]
  growth_barriers: string[]
  urgency_score: string
}

interface MatchedAgent {
  agent_name: string
  agent_type: string
  capabilities: string[]
  workflows: string[]
  pain_points_addressed: string[]
  expected_outcomes: string[]
  implementation_complexity: string
  roi_potential: string
}

interface RecommendedAgents {
  matched_agents: MatchedAgent[]
  solution_architecture: string
  integration_requirements: string[]
}

interface DeckSection {
  section_title: string
  section_type?: string
  content: string
  talking_points: string[]
  visual_suggestions?: string[]
}

interface ValueNarrative {
  executive_summary: string
  key_benefits: string[]
  roi_highlights: string[]
  competitive_advantages: string[]
}

interface DemoStep {
  step: string
  description: string
  duration_minutes: number
}

interface DemoFlow {
  demo_steps: DemoStep[]
  key_moments: string[]
  success_metrics: string[]
}

interface TalkTracks {
  opening: string
  problem_statement: string
  solution_intro: string
  closing: string
}

interface SalesContent {
  deck_sections: DeckSection[]
  value_narrative: ValueNarrative
  demo_flow: DemoFlow
  talk_tracks: TalkTracks
}

interface SalesPackage {
  customer_intelligence: CustomerIntelligence
  pain_points: PainPoints
  recommended_agents: RecommendedAgents
  sales_content: SalesContent
}

interface OrchestratorResult {
  company_name: string
  sales_package: SalesPackage
  package_summary: string
  next_steps: string[]
  email_sent: boolean
  package_url?: string
}

// =============================================================================
// Recent Packages Storage (local state simulation)
// =============================================================================

interface RecentPackage {
  id: string
  company_name: string
  timestamp: string
}

// =============================================================================
// Helper Components (defined outside to prevent re-creation)
// =============================================================================

function SeverityBadge({ severity }: { severity: string }) {
  const colors = {
    high: 'bg-red-100 text-red-800 border-red-300',
    medium: 'bg-yellow-100 text-yellow-800 border-yellow-300',
    low: 'bg-green-100 text-green-800 border-green-300',
  }
  const className = colors[severity as keyof typeof colors] || colors.low

  return (
    <Badge variant="outline" className={className}>
      {severity}
    </Badge>
  )
}

function ComplexityBadge({ complexity }: { complexity: string }) {
  const colors = {
    high: 'bg-orange-100 text-orange-800 border-orange-300',
    medium: 'bg-blue-100 text-blue-800 border-blue-300',
    low: 'bg-green-100 text-green-800 border-green-300',
  }
  const className = colors[complexity as keyof typeof colors] || colors.medium

  return (
    <Badge variant="outline" className={className}>
      {complexity} complexity
    </Badge>
  )
}

function ROIBadge({ roi }: { roi: string }) {
  const colors = {
    high: 'bg-emerald-100 text-emerald-800 border-emerald-300',
    medium: 'bg-blue-100 text-blue-800 border-blue-300',
    low: 'bg-gray-100 text-gray-800 border-gray-300',
  }
  const className = colors[roi as keyof typeof colors] || colors.medium

  return (
    <Badge variant="outline" className={className}>
      {roi} ROI
    </Badge>
  )
}

// =============================================================================
// Main Component
// =============================================================================

export default function Home() {
  const [companyName, setCompanyName] = useState('')
  const [contactEmail, setContactEmail] = useState('')
  const [industry, setIndustry] = useState('')
  const [painPoints, setPainPoints] = useState('')

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<OrchestratorResult | null>(null)

  const [recentPackages, setRecentPackages] = useState<RecentPackage[]>([])
  const [activeTab, setActiveTab] = useState('summary')

  const handleGeneratePackage = async () => {
    if (!companyName.trim() || !contactEmail.trim()) {
      setError('Company name and contact email are required')
      return
    }

    setLoading(true)
    setError(null)
    setResult(null)

    try {
      // Build message with context
      let message = `Generate a comprehensive sales package for ${companyName}`

      if (contactEmail) {
        message += `, contact: ${contactEmail}`
      }

      if (industry) {
        message += `, industry: ${industry}`
      }

      if (painPoints.trim()) {
        message += `. Known pain points: ${painPoints}`
      }

      const response = await callAIAgent(message, SALES_ORCHESTRATOR_ID)

      if (response.success && response.response.status === 'success') {
        const data = response.response.result as OrchestratorResult
        setResult(data)

        // Add to recent packages
        const newPackage: RecentPackage = {
          id: `pkg-${Date.now()}`,
          company_name: data.company_name,
          timestamp: new Date().toISOString(),
        }
        setRecentPackages(prev => [newPackage, ...prev.slice(0, 4)])

        // Switch to summary tab
        setActiveTab('summary')
      } else {
        setError(response.response.message || 'Failed to generate sales package')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Network error')
    } finally {
      setLoading(false)
    }
  }

  const handleExportPDF = () => {
    alert('PDF export functionality would be implemented here')
  }

  const handleExportPPT = () => {
    alert('PowerPoint export functionality would be implemented here')
  }

  const handleEmailToSelf = () => {
    if (result?.sales_package?.customer_intelligence?.key_decision_makers?.[0]) {
      const dm = result.sales_package.customer_intelligence.key_decision_makers[0]
      alert(`Email feature would send package to: ${contactEmail}\nFor: ${dm.name}, ${dm.title}`)
    } else {
      alert(`Email feature would send package to: ${contactEmail}`)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#1a1f36] via-[#1a1f36] to-[#2a2f46]">
      {/* Header */}
      <header className="bg-[#1a1f36] border-b border-gray-700 shadow-lg">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-[#4F46E5] rounded-lg flex items-center justify-center">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">Lyzr Sales Deck Generator</h1>
                <p className="text-sm text-gray-400">AI-Powered Sales Intelligence Platform</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-6 py-8">
        <div className="grid grid-cols-12 gap-6">
          {/* Left Sidebar - Input Form */}
          <div className="col-span-12 lg:col-span-4">
            <Card className="bg-white shadow-lg border-0">
              <CardHeader className="bg-gradient-to-r from-[#4F46E5] to-[#6366F1] text-white">
                <CardTitle className="flex items-center gap-2">
                  <Building2 className="w-5 h-5" />
                  Customer Details
                </CardTitle>
                <CardDescription className="text-gray-100">
                  Enter customer information to generate a customized sales package
                </CardDescription>
              </CardHeader>
              <CardContent className="p-6 space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="company-name" className="text-gray-700 font-medium">
                    Company Name <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="company-name"
                    type="text"
                    placeholder="Acme Financial Corp"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    className="border-gray-300"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="contact-email" className="text-gray-700 font-medium">
                    Contact Email <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="contact-email"
                    type="email"
                    placeholder="john.smith@acme.com"
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    className="border-gray-300"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="industry" className="text-gray-700 font-medium">
                    Industry
                  </Label>
                  <Select value={industry} onValueChange={setIndustry}>
                    <SelectTrigger id="industry" className="border-gray-300">
                      <SelectValue placeholder="Select industry..." />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Financial Services">Financial Services</SelectItem>
                      <SelectItem value="Healthcare">Healthcare</SelectItem>
                      <SelectItem value="Retail">Retail</SelectItem>
                      <SelectItem value="Manufacturing">Manufacturing</SelectItem>
                      <SelectItem value="Technology">Technology</SelectItem>
                      <SelectItem value="Real Estate">Real Estate</SelectItem>
                      <SelectItem value="Insurance">Insurance</SelectItem>
                      <SelectItem value="Education">Education</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="pain-points" className="text-gray-700 font-medium">
                    Known Pain Points
                  </Label>
                  <Textarea
                    id="pain-points"
                    placeholder="e.g., Legacy systems, compliance pressures, customer experience challenges..."
                    value={painPoints}
                    onChange={(e) => setPainPoints(e.target.value)}
                    className="border-gray-300 min-h-[100px]"
                  />
                </div>

                <Button
                  onClick={handleGeneratePackage}
                  disabled={loading || !companyName.trim() || !contactEmail.trim()}
                  className="w-full bg-[#4F46E5] hover:bg-[#4338CA] text-white font-semibold py-6 text-base"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      Generating Package...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-5 h-5 mr-2" />
                      Generate Sales Package
                    </>
                  )}
                </Button>

                {error && (
                  <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
                    <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                    <p className="text-sm text-red-800">{error}</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Recent Packages */}
            {recentPackages.length > 0 && (
              <Card className="bg-white shadow-lg border-0 mt-6">
                <CardHeader>
                  <CardTitle className="text-lg text-gray-800 flex items-center gap-2">
                    <FileText className="w-5 h-5 text-[#4F46E5]" />
                    Recent Packages
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {recentPackages.map((pkg) => (
                      <div
                        key={pkg.id}
                        className="p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
                      >
                        <p className="text-sm font-medium text-gray-800">{pkg.company_name}</p>
                        <p className="text-xs text-gray-500">
                          {new Date(pkg.timestamp).toLocaleString()}
                        </p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Main Content Area - Results */}
          <div className="col-span-12 lg:col-span-8">
            {!result && !loading && (
              <Card className="bg-white shadow-lg border-0">
                <CardContent className="p-12 text-center">
                  <div className="max-w-md mx-auto">
                    <div className="w-20 h-20 bg-[#4F46E5] bg-opacity-10 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Target className="w-10 h-10 text-[#4F46E5]" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-800 mb-2">
                      Ready to Generate Your Sales Package
                    </h2>
                    <p className="text-gray-600">
                      Enter customer details on the left and click "Generate Sales Package" to create a comprehensive, AI-powered sales deck with customer intelligence, pain point analysis, agent recommendations, and customized content.
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}

            {loading && (
              <Card className="bg-white shadow-lg border-0">
                <CardContent className="p-12">
                  <div className="max-w-md mx-auto text-center">
                    <Loader2 className="w-16 h-16 text-[#4F46E5] animate-spin mx-auto mb-4" />
                    <h2 className="text-2xl font-bold text-gray-800 mb-2">
                      Generating Sales Package
                    </h2>
                    <p className="text-gray-600 mb-6">
                      Our AI agents are analyzing customer data, identifying pain points, matching solutions, and creating customized sales content...
                    </p>
                    <div className="space-y-2 text-left bg-gray-50 p-4 rounded-lg">
                      <div className="flex items-center gap-2 text-sm text-gray-700">
                        <CheckCircle2 className="w-4 h-4 text-green-600" />
                        Researching company intelligence
                      </div>
                      <div className="flex items-center gap-2 text-sm text-gray-700">
                        <CheckCircle2 className="w-4 h-4 text-green-600" />
                        Analyzing pain points and challenges
                      </div>
                      <div className="flex items-center gap-2 text-sm text-gray-700">
                        <Loader2 className="w-4 h-4 text-[#4F46E5] animate-spin" />
                        Matching Lyzr AI agents to needs
                      </div>
                      <div className="flex items-center gap-2 text-sm text-gray-400">
                        <div className="w-4 h-4 border-2 border-gray-300 rounded-full" />
                        Generating sales deck content
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {result && result.sales_package && result.sales_package.sales_content && (
              <div className="space-y-6">
                {/* Action Bar */}
                <Card className="bg-white shadow-lg border-0">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h2 className="text-xl font-bold text-gray-800">
                          Sales Package: {result.company_name}
                        </h2>
                        <p className="text-sm text-gray-600">
                          Generated {new Date().toLocaleString()}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          onClick={handleExportPDF}
                          variant="outline"
                          className="border-gray-300 text-gray-700 hover:bg-gray-50"
                        >
                          <Download className="w-4 h-4 mr-2" />
                          Export PDF
                        </Button>
                        <Button
                          onClick={handleExportPPT}
                          variant="outline"
                          className="border-gray-300 text-gray-700 hover:bg-gray-50"
                        >
                          <Download className="w-4 h-4 mr-2" />
                          Export PPT
                        </Button>
                        <Button
                          onClick={handleEmailToSelf}
                          className="bg-[#4F46E5] hover:bg-[#4338CA] text-white"
                        >
                          <Mail className="w-4 h-4 mr-2" />
                          Email Package
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Tabbed Content */}
                <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                  <Card className="bg-white shadow-lg border-0">
                    <CardHeader className="pb-3">
                      <TabsList className="grid grid-cols-5 w-full bg-gray-100">
                        <TabsTrigger value="summary" className="text-sm">
                          Executive Summary
                        </TabsTrigger>
                        <TabsTrigger value="agents" className="text-sm">
                          Agent Showcase
                        </TabsTrigger>
                        <TabsTrigger value="pain-points" className="text-sm">
                          Pain Point Mapping
                        </TabsTrigger>
                        <TabsTrigger value="talk-tracks" className="text-sm">
                          Talk Tracks
                        </TabsTrigger>
                        <TabsTrigger value="demo" className="text-sm">
                          Demo Flow
                        </TabsTrigger>
                      </TabsList>
                    </CardHeader>

                    <CardContent className="p-6">
                      {/* Tab: Executive Summary */}
                      <TabsContent value="summary" className="mt-0 space-y-6">
                        <div>
                          <h3 className="text-lg font-bold text-gray-800 mb-3 flex items-center gap-2">
                            <TrendingUp className="w-5 h-5 text-[#4F46E5]" />
                            Package Summary
                          </h3>
                          <p className="text-gray-700 leading-relaxed">
                            {result.package_summary}
                          </p>
                        </div>

                        <Separator />

                        {/* Customer Intelligence */}
                        <div>
                          <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                            <Building2 className="w-5 h-5 text-[#4F46E5]" />
                            Customer Intelligence
                          </h3>
                          <div className="grid grid-cols-2 gap-4 mb-4">
                            <div className="p-4 bg-gray-50 rounded-lg">
                              <p className="text-xs text-gray-600 mb-1">Industry</p>
                              <p className="font-semibold text-gray-800">
                                {result.sales_package.customer_intelligence.industry}
                              </p>
                            </div>
                            <div className="p-4 bg-gray-50 rounded-lg">
                              <p className="text-xs text-gray-600 mb-1">Company Size</p>
                              <p className="font-semibold text-gray-800">
                                {result.sales_package.customer_intelligence.company_size}
                              </p>
                            </div>
                          </div>
                          <p className="text-gray-700 mb-4">
                            {result.sales_package.customer_intelligence.business_model}
                          </p>

                          {/* Tech Stack */}
                          <div className="mb-4">
                            <p className="text-sm font-medium text-gray-700 mb-2">Tech Stack:</p>
                            <div className="flex flex-wrap gap-2">
                              {result.sales_package.customer_intelligence.tech_stack.map((tech, i) => (
                                <Badge key={i} variant="secondary" className="bg-blue-100 text-blue-800">
                                  {tech}
                                </Badge>
                              ))}
                            </div>
                          </div>

                          {/* Key Decision Makers */}
                          <div className="mb-4">
                            <p className="text-sm font-medium text-gray-700 mb-3">Key Decision Makers:</p>
                            <div className="grid gap-3">
                              {result.sales_package.customer_intelligence.key_decision_makers.map((dm, i) => (
                                <div key={i} className="p-3 bg-gray-50 rounded-lg flex items-center justify-between">
                                  <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-[#4F46E5] rounded-full flex items-center justify-center">
                                      <Users className="w-5 h-5 text-white" />
                                    </div>
                                    <div>
                                      <p className="font-semibold text-gray-800">{dm.name}</p>
                                      <p className="text-sm text-gray-600">{dm.title}</p>
                                    </div>
                                  </div>
                                  <a
                                    href={dm.linkedin}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-[#4F46E5] hover:text-[#4338CA] flex items-center gap-1 text-sm"
                                  >
                                    LinkedIn <ExternalLink className="w-3 h-3" />
                                  </a>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Recent News */}
                          {result.sales_package.customer_intelligence.recent_news.length > 0 && (
                            <div>
                              <p className="text-sm font-medium text-gray-700 mb-3">Recent News:</p>
                              <div className="space-y-3">
                                {result.sales_package.customer_intelligence.recent_news.map((news, i) => (
                                  <div key={i} className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                                    <p className="font-semibold text-gray-800 mb-1">{news.title}</p>
                                    <p className="text-sm text-gray-700 mb-2">{news.summary}</p>
                                    <p className="text-xs text-gray-500">{news.date}</p>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>

                        <Separator />

                        {/* Value Narrative */}
                        <div>
                          <h3 className="text-lg font-bold text-gray-800 mb-3">Value Narrative</h3>
                          <p className="text-gray-700 mb-4 leading-relaxed">
                            {result.sales_package.sales_content.value_narrative.executive_summary}
                          </p>

                          <div className="grid md:grid-cols-2 gap-4">
                            <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                              <p className="text-sm font-semibold text-gray-800 mb-2">Key Benefits</p>
                              <ul className="space-y-1">
                                {result.sales_package.sales_content.value_narrative.key_benefits.map((benefit, i) => (
                                  <li key={i} className="text-sm text-gray-700 flex items-start gap-2">
                                    <CheckCircle2 className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
                                    {benefit}
                                  </li>
                                ))}
                              </ul>
                            </div>

                            <div className="p-4 bg-purple-50 border border-purple-200 rounded-lg">
                              <p className="text-sm font-semibold text-gray-800 mb-2">ROI Highlights</p>
                              <ul className="space-y-1">
                                {result.sales_package.sales_content.value_narrative.roi_highlights.map((roi, i) => (
                                  <li key={i} className="text-sm text-gray-700 flex items-start gap-2">
                                    <TrendingUp className="w-4 h-4 text-purple-600 flex-shrink-0 mt-0.5" />
                                    {roi}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </div>
                        </div>

                        <Separator />

                        {/* Next Steps */}
                        <div>
                          <h3 className="text-lg font-bold text-gray-800 mb-3">Next Steps</h3>
                          <ol className="space-y-2">
                            {result.next_steps.map((step, i) => (
                              <li key={i} className="flex items-start gap-3">
                                <div className="w-6 h-6 bg-[#4F46E5] text-white rounded-full flex items-center justify-center text-sm font-semibold flex-shrink-0">
                                  {i + 1}
                                </div>
                                <p className="text-gray-700 pt-0.5">{step}</p>
                              </li>
                            ))}
                          </ol>
                        </div>
                      </TabsContent>

                      {/* Tab: Agent Showcase */}
                      <TabsContent value="agents" className="mt-0">
                        <ScrollArea className="h-[600px] pr-4">
                          <div className="space-y-4">
                            <div className="mb-4">
                              <h3 className="text-lg font-bold text-gray-800 mb-2">
                                Recommended Lyzr AI Agents ({result.sales_package.recommended_agents.matched_agents.length})
                              </h3>
                              <p className="text-sm text-gray-600">
                                {result.sales_package.recommended_agents.solution_architecture}
                              </p>
                            </div>

                            {result.sales_package.recommended_agents.matched_agents.map((agent, i) => (
                              <Card key={i} className="border border-gray-200 shadow-sm">
                                <CardHeader className="pb-3">
                                  <div className="flex items-start justify-between">
                                    <div>
                                      <CardTitle className="text-base text-gray-800">
                                        {agent.agent_name}
                                      </CardTitle>
                                      <CardDescription className="text-sm">
                                        {agent.agent_type}
                                      </CardDescription>
                                    </div>
                                    <div className="flex gap-2">
                                      <ComplexityBadge complexity={agent.implementation_complexity} />
                                      <ROIBadge roi={agent.roi_potential} />
                                    </div>
                                  </div>
                                </CardHeader>
                                <CardContent className="space-y-3">
                                  <div>
                                    <p className="text-xs font-semibold text-gray-700 mb-2">Capabilities:</p>
                                    <ul className="space-y-1">
                                      {agent.capabilities.map((cap, j) => (
                                        <li key={j} className="text-sm text-gray-700 flex items-start gap-2">
                                          <CheckCircle2 className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
                                          {cap}
                                        </li>
                                      ))}
                                    </ul>
                                  </div>

                                  <div>
                                    <p className="text-xs font-semibold text-gray-700 mb-2">Workflows:</p>
                                    <div className="flex flex-wrap gap-1">
                                      {agent.workflows.map((workflow, j) => (
                                        <Badge key={j} variant="outline" className="text-xs bg-blue-50 text-blue-800 border-blue-200">
                                          {workflow}
                                        </Badge>
                                      ))}
                                    </div>
                                  </div>

                                  <div>
                                    <p className="text-xs font-semibold text-gray-700 mb-2">Pain Points Addressed:</p>
                                    <div className="flex flex-wrap gap-1">
                                      {agent.pain_points_addressed.map((pain, j) => (
                                        <Badge key={j} variant="outline" className="text-xs bg-red-50 text-red-800 border-red-200">
                                          {pain}
                                        </Badge>
                                      ))}
                                    </div>
                                  </div>

                                  <div>
                                    <p className="text-xs font-semibold text-gray-700 mb-2">Expected Outcomes:</p>
                                    <ul className="space-y-1">
                                      {agent.expected_outcomes.map((outcome, j) => (
                                        <li key={j} className="text-sm text-gray-700 flex items-start gap-2">
                                          <Target className="w-4 h-4 text-[#4F46E5] flex-shrink-0 mt-0.5" />
                                          {outcome}
                                        </li>
                                      ))}
                                    </ul>
                                  </div>
                                </CardContent>
                              </Card>
                            ))}

                            {/* Integration Requirements */}
                            <Card className="border border-gray-200 shadow-sm bg-amber-50">
                              <CardHeader>
                                <CardTitle className="text-base text-gray-800">Integration Requirements</CardTitle>
                              </CardHeader>
                              <CardContent>
                                <ul className="space-y-2">
                                  {result.sales_package.recommended_agents.integration_requirements.map((req, i) => (
                                    <li key={i} className="text-sm text-gray-700 flex items-start gap-2">
                                      <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                                      {req}
                                    </li>
                                  ))}
                                </ul>
                              </CardContent>
                            </Card>
                          </div>
                        </ScrollArea>
                      </TabsContent>

                      {/* Tab: Pain Point Mapping */}
                      <TabsContent value="pain-points" className="mt-0">
                        <ScrollArea className="h-[600px] pr-4">
                          <div className="space-y-4">
                            <div className="flex items-center justify-between mb-4">
                              <h3 className="text-lg font-bold text-gray-800">
                                Pain Point Analysis
                              </h3>
                              <Badge className="bg-red-600 text-white">
                                Urgency Score: {result.sales_package.pain_points.urgency_score}/10
                              </Badge>
                            </div>

                            {/* Primary Pain Points */}
                            <div>
                              <p className="text-sm font-semibold text-gray-700 mb-3">Primary Pain Points:</p>
                              <div className="space-y-3">
                                {result.sales_package.pain_points.primary_pain_points.map((pain, i) => (
                                  <Card key={i} className="border border-gray-200 shadow-sm">
                                    <CardHeader className="pb-3">
                                      <div className="flex items-start justify-between">
                                        <CardTitle className="text-base text-gray-800">
                                          {pain.pain_point}
                                        </CardTitle>
                                        <SeverityBadge severity={pain.severity} />
                                      </div>
                                    </CardHeader>
                                    <CardContent>
                                      <p className="text-sm text-gray-700">{pain.description}</p>
                                    </CardContent>
                                  </Card>
                                ))}
                              </div>
                            </div>

                            {/* Business Pressures */}
                            <div>
                              <p className="text-sm font-semibold text-gray-700 mb-3">Business Pressures:</p>
                              <div className="grid gap-3">
                                {result.sales_package.pain_points.business_pressures.map((pressure, i) => (
                                  <div key={i} className="p-4 bg-orange-50 border border-orange-200 rounded-lg">
                                    <p className="font-semibold text-gray-800 mb-1">{pressure.pressure}</p>
                                    <p className="text-sm text-gray-700">{pressure.impact}</p>
                                  </div>
                                ))}
                              </div>
                            </div>

                            {/* Operational Challenges */}
                            <div>
                              <p className="text-sm font-semibold text-gray-700 mb-3">Operational Challenges:</p>
                              <ul className="space-y-2">
                                {result.sales_package.pain_points.operational_challenges.map((challenge, i) => (
                                  <li key={i} className="text-sm text-gray-700 flex items-start gap-2 p-2 bg-gray-50 rounded">
                                    <AlertCircle className="w-4 h-4 text-gray-600 flex-shrink-0 mt-0.5" />
                                    {challenge}
                                  </li>
                                ))}
                              </ul>
                            </div>

                            {/* Technology Gaps */}
                            <div>
                              <p className="text-sm font-semibold text-gray-700 mb-3">Technology Gaps:</p>
                              <ul className="space-y-2">
                                {result.sales_package.pain_points.technology_gaps.map((gap, i) => (
                                  <li key={i} className="text-sm text-gray-700 flex items-start gap-2 p-2 bg-blue-50 rounded">
                                    <AlertCircle className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
                                    {gap}
                                  </li>
                                ))}
                              </ul>
                            </div>

                            {/* Competitive Threats */}
                            <div>
                              <p className="text-sm font-semibold text-gray-700 mb-3">Competitive Threats:</p>
                              <ul className="space-y-2">
                                {result.sales_package.pain_points.competitive_threats.map((threat, i) => (
                                  <li key={i} className="text-sm text-gray-700 flex items-start gap-2 p-2 bg-red-50 rounded">
                                    <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
                                    {threat}
                                  </li>
                                ))}
                              </ul>
                            </div>

                            {/* Growth Barriers */}
                            <div>
                              <p className="text-sm font-semibold text-gray-700 mb-3">Growth Barriers:</p>
                              <ul className="space-y-2">
                                {result.sales_package.pain_points.growth_barriers.map((barrier, i) => (
                                  <li key={i} className="text-sm text-gray-700 flex items-start gap-2 p-2 bg-yellow-50 rounded">
                                    <AlertCircle className="w-4 h-4 text-yellow-600 flex-shrink-0 mt-0.5" />
                                    {barrier}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </div>
                        </ScrollArea>
                      </TabsContent>

                      {/* Tab: Talk Tracks */}
                      <TabsContent value="talk-tracks" className="mt-0">
                        <ScrollArea className="h-[600px] pr-4">
                          <div className="space-y-6">
                            {/* Talk Tracks */}
                            <div className="space-y-4">
                              <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                                <p className="text-xs font-semibold text-gray-700 mb-2">Opening:</p>
                                <p className="text-sm text-gray-800 italic">
                                  "{result.sales_package.sales_content.talk_tracks.opening}"
                                </p>
                              </div>

                              <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                                <p className="text-xs font-semibold text-gray-700 mb-2">Problem Statement:</p>
                                <p className="text-sm text-gray-800 italic">
                                  "{result.sales_package.sales_content.talk_tracks.problem_statement}"
                                </p>
                              </div>

                              <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                                <p className="text-xs font-semibold text-gray-700 mb-2">Solution Introduction:</p>
                                <p className="text-sm text-gray-800 italic">
                                  "{result.sales_package.sales_content.talk_tracks.solution_intro}"
                                </p>
                              </div>

                              <div className="p-4 bg-purple-50 border border-purple-200 rounded-lg">
                                <p className="text-xs font-semibold text-gray-700 mb-2">Closing:</p>
                                <p className="text-sm text-gray-800 italic">
                                  "{result.sales_package.sales_content.talk_tracks.closing}"
                                </p>
                              </div>
                            </div>

                            <Separator />

                            {/* Deck Sections */}
                            <div>
                              <h3 className="text-lg font-bold text-gray-800 mb-4">Deck Sections</h3>
                              <div className="space-y-4">
                                {result.sales_package.sales_content.deck_sections.map((section, i) => (
                                  <Card key={i} className="border border-gray-200 shadow-sm">
                                    <CardHeader>
                                      <CardTitle className="text-base text-gray-800">
                                        {i + 1}. {section.section_title}
                                      </CardTitle>
                                      {section.section_type && (
                                        <Badge variant="outline" className="w-fit text-xs">
                                          {section.section_type}
                                        </Badge>
                                      )}
                                    </CardHeader>
                                    <CardContent className="space-y-3">
                                      <p className="text-sm text-gray-700">{section.content}</p>

                                      <div>
                                        <p className="text-xs font-semibold text-gray-700 mb-2">Talking Points:</p>
                                        <ul className="space-y-1">
                                          {section.talking_points.map((point, j) => (
                                            <li key={j} className="text-sm text-gray-700 flex items-start gap-2">
                                              <CheckCircle2 className="w-4 h-4 text-[#4F46E5] flex-shrink-0 mt-0.5" />
                                              {point}
                                            </li>
                                          ))}
                                        </ul>
                                      </div>

                                      {section.visual_suggestions && section.visual_suggestions.length > 0 && (
                                        <div>
                                          <p className="text-xs font-semibold text-gray-700 mb-2">Visual Suggestions:</p>
                                          <div className="flex flex-wrap gap-1">
                                            {section.visual_suggestions.map((visual, j) => (
                                              <Badge key={j} variant="outline" className="text-xs bg-purple-50 text-purple-800 border-purple-200">
                                                {visual}
                                              </Badge>
                                            ))}
                                          </div>
                                        </div>
                                      )}
                                    </CardContent>
                                  </Card>
                                ))}
                              </div>
                            </div>
                          </div>
                        </ScrollArea>
                      </TabsContent>

                      {/* Tab: Demo Flow */}
                      <TabsContent value="demo" className="mt-0">
                        <ScrollArea className="h-[600px] pr-4">
                          <div className="space-y-6">
                            {/* Demo Steps */}
                            <div>
                              <h3 className="text-lg font-bold text-gray-800 mb-4">Demo Steps</h3>
                              <div className="space-y-4">
                                {result.sales_package.sales_content.demo_flow.demo_steps.map((step, i) => (
                                  <Card key={i} className="border border-gray-200 shadow-sm">
                                    <CardHeader className="pb-3">
                                      <div className="flex items-start justify-between">
                                        <CardTitle className="text-base text-gray-800">
                                          Step {i + 1}: {step.step}
                                        </CardTitle>
                                        <Badge variant="outline" className="bg-blue-50 text-blue-800">
                                          {step.duration_minutes} min
                                        </Badge>
                                      </div>
                                    </CardHeader>
                                    <CardContent>
                                      <p className="text-sm text-gray-700">{step.description}</p>
                                    </CardContent>
                                  </Card>
                                ))}
                              </div>
                            </div>

                            {/* Key Moments */}
                            <div>
                              <h3 className="text-base font-bold text-gray-800 mb-3">Key Moments</h3>
                              <ul className="space-y-2">
                                {result.sales_package.sales_content.demo_flow.key_moments.map((moment, i) => (
                                  <li key={i} className="text-sm text-gray-700 flex items-start gap-2 p-3 bg-green-50 border border-green-200 rounded-lg">
                                    <Sparkles className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
                                    {moment}
                                  </li>
                                ))}
                              </ul>
                            </div>

                            {/* Success Metrics */}
                            <div>
                              <h3 className="text-base font-bold text-gray-800 mb-3">Success Metrics</h3>
                              <ul className="space-y-2">
                                {result.sales_package.sales_content.demo_flow.success_metrics.map((metric, i) => (
                                  <li key={i} className="text-sm text-gray-700 flex items-start gap-2 p-3 bg-purple-50 border border-purple-200 rounded-lg">
                                    <TrendingUp className="w-4 h-4 text-purple-600 flex-shrink-0 mt-0.5" />
                                    {metric}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </div>
                        </ScrollArea>
                      </TabsContent>
                    </CardContent>
                  </Card>
                </Tabs>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
