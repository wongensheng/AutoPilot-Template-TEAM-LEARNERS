'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Icons } from '@/components/ui/icons'

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
}

// Define the shape of the data coming from FastAPI
interface Exception {
  id: number | string;
  lead_name: string;
  company_name: string;
  reason: string;
  status: string;
  created_at: string;
}

export default function WorkbenchPage() {
  const [exceptions, setExceptions] = useState<Exception[]>([])
  const [loading, setLoading] = useState(true)

  const fetchExceptions = async () => {
    try {
      // Added a timestamp parameter and 'no-store' to aggressively bypass all browser caching
      const response = await fetch(`http://localhost:8000/api/exceptions?t=${new Date().getTime()}`, {
        cache: 'no-store'
      })
      const data = await response.json()
      
      // Print exactly what the backend sends us to your browser console
      console.log("DATA RECEIVED FROM BACKEND:", data)
      
      // Robust mapping
      const realData = data.data || data.queue || data.exceptions || (Array.isArray(data) ? data : [])
      setExceptions(realData)
    } catch (error) {
      console.error('Error fetching exceptions:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchExceptions()
    // Poll every 5 seconds for the live demo effect
    const interval = setInterval(fetchExceptions, 5000)
    return () => clearInterval(interval)
  }, [])

  const handleResolve = async (id: number | string, action: string) => {
    try {
      const response = await fetch(`http://localhost:8000/api/exceptions/${id}/resolve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }),
      })
      
      if (response.ok) {
        // Instantly refresh the table to show the lead was removed and pushed to the Dashboard
        fetchExceptions()
      }
    } catch (error) {
      console.error(`Error resolving exception ${id}:`, error)
    }
  }

  return (
    <motion.div
      className='space-y-8'
      variants={containerVariants}
      initial='hidden'
      animate='visible'
    >
      {/* Header */}
      <motion.div variants={itemVariants}>
        <h1 className='text-display-3 font-bold tracking-tight text-brand-navy dark:text-white'>
          Exception Workbench
        </h1>
        <p className='mt-2 text-lg text-muted-foreground'>
          Human-in-the-loop queue for strategic holds and compliance overrides.
        </p>
      </motion.div>

      {/* Exceptions Table */}
      <motion.div variants={itemVariants}>
        <Card className="shadow-lg overflow-hidden border-orange-500/30">
          <CardHeader className="bg-slate-50 dark:bg-slate-900/50 border-b border-border">
            <CardTitle className='flex items-center gap-2 text-orange-600 dark:text-orange-400'>
              <Icons.alertCircle className='h-5 w-5' />
              Quarantined Leads
            </CardTitle>
            <CardDescription>
              Leads halted by deterministic policy gates. Review and approve to force SQL write-back.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-muted/50 text-muted-foreground uppercase font-semibold text-xs tracking-wider">
                  <tr>
                    <th className="px-6 py-4">Lead Name</th>
                    <th className="px-6 py-4">Company</th>
                    <th className="px-6 py-4">System Halt Reason</th>
                    <th className="px-6 py-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {loading && exceptions.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-6 py-12 text-center text-muted-foreground font-medium animate-pulse">
                        Loading exception queue...
                      </td>
                    </tr>
                  ) : exceptions.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-6 py-12">
                        <div className="flex flex-col items-center justify-center text-muted-foreground font-medium">
                          <div className="mb-3 rounded-full bg-emerald-100 p-3">
                            <Icons.check className="h-6 w-6 text-emerald-500" />
                          </div>
                          No pending exceptions. The pipeline is clear.
                        </div>
                      </td>
                    </tr>
                  ) : (
                    exceptions.map((exc) => (
                      <tr key={exc.id} className="hover:bg-muted/50 transition-colors">
                        <td className="px-6 py-4 font-medium">{exc.lead_name || 'Unknown Lead'}</td>
                        <td className="px-6 py-4 text-muted-foreground">{exc.company_name || 'Unknown Company'}</td>
                        <td className="px-6 py-4">
                          <span className="inline-flex items-center rounded-md bg-orange-500/10 px-2 py-1 text-xs font-medium text-orange-600 dark:text-orange-400 ring-1 ring-inset ring-orange-500/20">
                            {exc.reason || 'Flagged for compliance review'}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <Button 
                            onClick={() => handleResolve(exc.id, 'approve')}
                            size="sm"
                            className="bg-indigo-600 hover:bg-indigo-500 text-white shadow-md transition-all"
                          >
                            <Icons.check className="mr-2 h-4 w-4" />
                            Override & Approve
                          </Button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  )
}git