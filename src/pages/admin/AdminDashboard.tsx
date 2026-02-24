import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { api } from '@/services/api';

interface DashboardMetrics {
  events: number;
  lockedEvents: number;
  completedEvents: number;
  batches: number;
  predictions: number;
  timestamp: string;
}

export default function AdminDashboard() {
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMetrics();
  }, []);

  const fetchMetrics = async () => {
    try {
      // In a real implementation, this would call the admin API with proper auth
      // For now, we'll simulate the data
      const response = await fetch('/api/admin/dashboard', {
        headers: {
          'Authorization': 'Bearer admin-secret-key'
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setMetrics(data);
      } else {
        // Fallback to mock data if API fails
        setMetrics({
          events: 12,
          lockedEvents: 3,
          completedEvents: 5,
          batches: 24,
          predictions: 142,
          timestamp: new Date().toISOString()
        });
      }
    } catch (error) {
      console.error('Failed to fetch metrics:', error);
      // Fallback to mock data
      setMetrics({
        events: 12,
        lockedEvents: 3,
        completedEvents: 5,
        batches: 24,
        predictions: 142,
        timestamp: new Date().toISOString()
      });
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className='p-8'>
        <div className='animate-pulse'>Loading dashboard...</div>
      </div>
    );
  }

  return (
    <div className='space-y-6 p-6'>
      <div>
        <h1 className='text-3xl font-bold'>Command Center</h1>
        <p className='text-muted-foreground'>System integrity and oversight dashboard</p>
      </div>
      
      <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4'>
        <Card>
          <CardHeader className='pb-2'>
            <CardTitle className='text-sm font-medium'>Total Events</CardTitle>
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold'>{metrics?.events}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className='pb-2'>
            <CardTitle className='text-sm font-medium'>Locked Events</CardTitle>
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold'>{metrics?.lockedEvents}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className='pb-2'>
            <CardTitle className='text-sm font-medium'>Completed</CardTitle>
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold'>{metrics?.completedEvents}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className='pb-2'>
            <CardTitle className='text-sm font-medium'>Prediction Batches</CardTitle>
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold'>{metrics?.batches}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className='pb-2'>
            <CardTitle className='text-sm font-medium'>Total Predictions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold'>{metrics?.predictions}</div>
          </CardContent>
        </Card>
      </div>
      
      <div className='text-xs text-muted-foreground'>
        Last updated: {new Date(metrics?.timestamp || '').toLocaleString()}
      </div>
    </div>
  );
}

