'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import Sidebar from '../components/Sidebar';

const stats = [
  {
    title: 'Total Observations',
    value: '2,486',
    change: '+12.5%',
    note: 'Satellite detections',
    icon: '◉',
  },
  {
    title: 'Total Incidents',
    value: '1,248',
    change: '+8.2%',
    note: 'Recorded incidents',
    icon: '◎',
  },
  {
    title: 'Pending Review',
    value: '186',
    change: 'Needs attention',
    note: 'Awaiting verification',
    icon: '◷',
  },
  {
    title: 'Resolved Incidents',
    value: '864',
    change: '69.2%',
    note: 'Of total incidents',
    icon: '✓',
  },
];

const activities = [
  {
    title: 'New satellite observation detected',
    location: 'Bathinda, Punjab',
    time: '10 minutes ago',
    status: 'New',
  },
  {
    title: 'Incident assigned to field officer',
    location: 'Hisar, Haryana',
    time: '35 minutes ago',
    status: 'Assigned',
  },
  {
    title: 'Incident marked under investigation',
    location: 'Ludhiana, Punjab',
    time: '1 hour ago',
    status: 'Investigating',
  },
  {
    title: 'Incident resolution recorded',
    location: 'Karnal, Haryana',
    time: '2 hours ago',
    status: 'Resolved',
  },
];

const states = [
  { name: 'Punjab', count: 420, percent: 85 },
  { name: 'Haryana', count: 350, percent: 70 },
  { name: 'Uttar Pradesh', count: 290, percent: 58 },
  { name: 'Rajasthan', count: 210, percent: 42 },
  { name: 'Madhya Pradesh', count: 160, percent: 32 },
];

function StatCard({ item }) {
  return (
    <div className='rounded-2xl border border-[#e1e2d4] bg-[#f9f7ed] p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md'>
      <div className='flex items-center justify-between'>
        <p className='text-sm font-semibold text-[#71816c]'>{item.title}</p>

        <div className='flex h-11 w-11 items-center justify-center rounded-xl bg-[#e5ecdd] text-xl text-[#315c45]'>
          {item.icon}
        </div>
      </div>

      <h2 className='mt-5 text-3xl font-bold text-[#294936]'>{item.value}</h2>

      <div className='mt-3 flex flex-wrap items-center gap-2'>
        <span className='rounded-full bg-[#e5ecdd] px-2.5 py-1 text-xs font-bold text-[#315c45]'>
          {item.change}
        </span>

        <span className='text-xs text-[#929b87]'>{item.note}</span>
      </div>
    </div>
  );
}

export default function DashboardPage() {

  const [observations, setObservations] = useState([]);
  const [incidents, setIncidents] = useState([]);
  const [selectedState, setSelectedState] = useState('All India');
const [showNotifications, setShowNotifications] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [officers, setOfficers] = useState([]);
const [officersLoading, setOfficersLoading] = useState(true);
const [officersError, setOfficersError] = useState('');
const [officerActionId, setOfficerActionId] = useState(null);
const [officerMessage, setOfficerMessage] = useState('');

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const token = localStorage.getItem('ecotrack_token');

        if (!token) {
          setError('Authentication token not found.');
          return;
        }

        const headers = {
          Authorization: `Bearer ${token}`,
        };

        const [observationResponse, incidentResponse] =
          await Promise.all([
            fetch('http://localhost:5000/api/observations', {
              method: 'GET',
              headers,
            }),
            fetch('http://localhost:5000/api/incidents', {
              method: 'GET',
              headers,
            }),
          ]);

        const observationResult = await observationResponse.json();
        const incidentResult = await incidentResponse.json();

        if (!observationResponse.ok || !observationResult.success) {
          throw new Error(
            observationResult.message || 'Unable to fetch observations.'
          );
        }

        if (!incidentResponse.ok || !incidentResult.success) {
          throw new Error(
            incidentResult.message || 'Unable to fetch incidents.'
          );
        }

        const observationList = Array.isArray(observationResult.data)
          ? observationResult.data
          : observationResult.data?.observations || [];

        const incidentList = Array.isArray(incidentResult.data)
          ? incidentResult.data
          : incidentResult.data?.incidents || [];

        setObservations(observationList);
        setIncidents(incidentList);
      } catch (err) {
        console.error('Dashboard API error:', err);
        setError(err.message || 'Unable to load dashboard data.');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  useEffect(() => {
    const fetchOfficers = async () => {
        try {
            const token = localStorage.getItem('ecotrack_token');

            if (!token) {
                setOfficersError('Authentication token not found.');
                return;
            }

            const response = await fetch(
                'http://localhost:5000/api/auth/officers',
                {
                    method: 'GET',
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(
                    result.message || 'Unable to fetch officers.'
                );
            }

            setOfficers(
                Array.isArray(result.data) ? result.data : []
            );
        } catch (err) {
            console.error('Officer fetch error:', err);
            setOfficersError(
                err.message || 'Unable to load officers.'
            );
        } finally {
            setOfficersLoading(false);
        }
    };

    fetchOfficers();
}, []);

const availableStates = [
  ...new Set(
    incidents
      .map((incident) => incident.state?.trim())
      .filter(Boolean)
  ),
].sort((a, b) => a.localeCompare(b));

const filteredIncidents =
  selectedState === 'All India'
    ? incidents
    : incidents.filter(
        (incident) => incident.state?.trim() === selectedState
      );

 const pendingCount = filteredIncidents.filter(
  (incident) => incident.status === 'PENDING_REVIEW'
).length;

const resolvedCount = filteredIncidents.filter(
  (incident) => incident.status === 'RESOLVED'
).length;

  const stateCounts = incidents.reduce((acc, incident) => {
  const stateName = incident.state?.trim();

  if (!stateName) return acc;

  acc[stateName] = (acc[stateName] || 0) + 1;
  return acc;
}, {});

const states = Object.entries(stateCounts)
  .map(([name, count]) => ({ name, count }))
  .sort((a, b) => b.count - a.count);

const maxStateCount = Math.max(
  ...states.map((state) => state.count),
  1
);

const activities = [...incidents]
  .sort(
    (a, b) =>
      new Date(b.updatedAt || b.createdAt) -
      new Date(a.updatedAt || a.createdAt)
  )
  .slice(0, 5)
  .map((incident) => {
    const statusLabels = {
      NEW_OBSERVATION: 'New',
      PENDING_REVIEW: 'Pending Review',
      ASSIGNED: 'Assigned',
      UNDER_INVESTIGATION: 'Investigating',
      RESOLVED: 'Resolved',
      DISMISSED: 'Dismissed',
    };

    const titles = {
      NEW_OBSERVATION: 'New incident recorded',
      PENDING_REVIEW: 'Incident pending review',
      ASSIGNED: 'Incident assigned to field officer',
      UNDER_INVESTIGATION: 'Incident under investigation',
      RESOLVED: 'Incident resolution recorded',
      DISMISSED: 'Incident dismissed',
    };

    return {
      title: titles[incident.status] || 'Incident status updated',
      location: `${incident.district}, ${incident.state}`,
      time: new Date(
        incident.updatedAt || incident.createdAt
      ).toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      }),
      status: statusLabels[incident.status] || incident.status,
      incidentId: incident.incidentId,
    };
  });

  const handleOfficerApproval = async (officerId, approvalStatus) => {
    try {
        setOfficerActionId(officerId);
        setOfficerMessage('');
        setOfficersError('');

        const token = localStorage.getItem('ecotrack_token');

        const response = await fetch(
            `http://localhost:5000/api/auth/officers/${officerId}/approve`,
            {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ approvalStatus }),
            }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(
                result.message || 'Unable to update officer approval.'
            );
        }

        setOfficers((previousOfficers) =>
            previousOfficers.map((officer) =>
                officer._id === officerId
                    ? { ...officer, ...result.data }
                    : officer
            )
        );

        setOfficerMessage(
            `Officer ${approvalStatus.toLowerCase()} successfully.`
        );
    } catch (err) {
        setOfficersError(err.message);
    } finally {
        setOfficerActionId(null);
    }
};

  const stats = [
    {
      title: 'Total Observations',
      value: loading ? '...' : observations.length.toLocaleString('en-IN'),
      change: 'Live',
      note: 'Database observations',
      icon: '◉',
    },
    {
      title: 'Total Incidents',
      value: loading ? '...' : incidents.length.toLocaleString('en-IN'),
      change: 'Live',
      note: 'Recorded incidents',
      icon: '◎',
    },
    {
      title: 'Pending Review',
      value: loading ? '...' : pendingCount.toLocaleString('en-IN'),
      change: 'Live',
      note: 'Awaiting verification',
      icon: '◷',
    },
    {
      title: 'Resolved Incidents',
      value: loading ? '...' : resolvedCount.toLocaleString('en-IN'),
      change: 'Live',
      note: 'Resolved records',
      icon: '✓',
    },
  ];
  return (
    <div className='min-h-screen bg-[#f1f0e5]'>
      {/* Separate Sidebar Component */}
      <Sidebar />

      {/* Main Content */}
     <main className='ml-20 min-h-screen min-w-0 transition-[margin] duration-300 peer-data-[collapsed=false]:ml-64'>
        {/* Header */}
        <header className='sticky top-0 z-20 flex min-h-20 flex-wrap items-center justify-between gap-3 border-b border-[#e1e2d4] bg-[#f9f7ed]/95 px-5 py-4 backdrop-blur-md sm:px-8'>
          <div>
            <h2 className='text-xl font-bold text-[#294936]'>Dashboard</h2>

            <p className='mt-1 text-xs text-[#82907b] sm:text-sm'>
              Environmental Fire Monitoring System
            </p>
          </div>

          <div className='flex items-center gap-3'>
            <span className='hidden rounded-full bg-[#e5ecdd] px-4 py-2 text-xs font-semibold text-[#315c45] sm:block'>
              India Overview
            </span>

            <button className='rounded-xl border border-[#dce2d3] bg-[#f4f2e7] px-4 py-2.5 text-sm font-semibold text-[#52664f] transition hover:bg-[#e5ecdd]'>
              🔔 Notifications
            </button>
          </div>
        </header>

        <div className='space-y-8 p-5 sm:p-8'>
          {/* Welcome Section */}
          <section>
            <p className='text-xs font-bold uppercase tracking-[2px] text-[#a16d3f]'>
              National Overview
            </p>

            <h1 className='mt-2 text-2xl font-bold text-[#294936] sm:text-3xl'>
              Welcome to EcoTrack 🌿
            </h1>

            <p className='mt-2 max-w-2xl text-sm leading-6 text-[#71816c]'>
              Monitor satellite observations and manage environmental fire
              incidents across India.
            </p>
          </section>

          {/* Statistics Cards */}
          <section className='grid gap-5 sm:grid-cols-2 xl:grid-cols-4'>
            {stats.map((item) => (
              <StatCard
                key={item.title}
                item={item}
              />
            ))}
          </section>

          {/* District Officer Management */}
<section className='rounded-2xl border border-[#e1e2d4] bg-[#f9f7ed] p-5 sm:p-6'>
    <div className='mb-6 flex flex-wrap items-center justify-between gap-3'>
        <div>
            <h3 className='text-lg font-bold text-[#294936]'>
                District Officer Management
            </h3>
            <p className='mt-1 text-sm text-[#82907b]'>
                Review and manage district officer registrations
            </p>
        </div>

        <span className='rounded-full bg-[#f7edda] px-3 py-2 text-xs font-bold text-[#a16d3f]'>
            Pending: {officers.filter(
                (officer) => officer.approvalStatus === 'PENDING'
            ).length}
        </span>
    </div>

    {officerMessage && (
        <div className='mb-4 rounded-lg bg-[#e5ecdd] p-3 text-sm font-semibold text-[#315c45]'>
            {officerMessage}
        </div>
    )}

    {officersError && (
        <div className='mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700'>
            {officersError}
        </div>
    )}

    {officersLoading ? (
        <p className='py-6 text-center text-sm text-[#82907b]'>
            Loading registered officers...
        </p>
    ) : officers.length === 0 ? (
        <p className='py-6 text-center text-sm text-[#82907b]'>
            No district officers registered yet.
        </p>
    ) : (
        <div className='grid grid-cols-1 gap-4 xl:grid-cols-2'>
            {officers.map((officer) => (
                <div
                    key={officer._id}
                    className='min-w-0 rounded-xl border border-[#e1e2d4] bg-white p-4 sm:p-5'
                >
                    <div className='flex flex-wrap items-start justify-between gap-3'>
                        <div className='min-w-0'>
                            <h4 className='break-words font-bold text-[#294936]'>
                                {officer.name}
                            </h4>
                            <p className='mt-1 break-all text-sm text-[#82907b]'>
                                {officer.email}
                            </p>
                        </div>

                        <span className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-bold ${
                            officer.approvalStatus === 'APPROVED'
                                ? 'bg-green-100 text-green-700'
                                : officer.approvalStatus === 'REJECTED'
                                    ? 'bg-red-100 text-red-700'
                                    : 'bg-amber-100 text-amber-700'
                        }`}>
                            {officer.approvalStatus || 'PENDING'}
                        </span>
                    </div>

                    <div className='mt-4 grid grid-cols-1 gap-2 text-sm text-[#52664f] sm:grid-cols-3'>
                        <p>
                            <span className='font-semibold'>City:</span>{' '}
                            {officer.city || 'N/A'}
                        </p>
                        <p>
                            <span className='font-semibold'>District:</span>{' '}
                            {officer.district || 'N/A'}
                        </p>
                        <p>
                            <span className='font-semibold'>State:</span>{' '}
                            {officer.state || 'N/A'}
                        </p>
                    </div>

                    <div className='mt-5 flex flex-wrap gap-2'>
                        {officer.approvalStatus !== 'APPROVED' && (
                            <button
                                onClick={() => handleOfficerApproval(
                                    officer._id,
                                    'APPROVED'
                                )}
                                disabled={officerActionId === officer._id}
                                className='flex-1 rounded-lg bg-[#315c45] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#294936] disabled:cursor-not-allowed disabled:opacity-50'
                            >
                                {officerActionId === officer._id
                                    ? 'Processing...'
                                    : 'Approve'}
                            </button>
                        )}

                        {officer.approvalStatus !== 'REJECTED' && (
                            <button
                                onClick={() => handleOfficerApproval(
                                    officer._id,
                                    'REJECTED'
                                )}
                                disabled={officerActionId === officer._id}
                                className='flex-1 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-700 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50'
                            >
                                Reject
                            </button>
                        )}
                    </div>
                </div>
            ))}
        </div>
    )}
</section>

          {/* Incident Status and Data Health */}
          <section className='grid gap-6 xl:grid-cols-3'>
            {/* Incident Status */}
            <div className='rounded-2xl border border-[#e1e2d4] bg-[#f9f7ed] p-6 xl:col-span-2'>
              <div className='mb-7 flex flex-wrap items-center justify-between gap-3'>
                <div>
                  <h3 className='font-bold text-[#294936]'>
                    Incident Status Overview
                  </h3>

                  <p className='mt-1 text-sm text-[#82907b]'>
                    Current distribution of incidents
                  </p>
                </div>

                <span className='rounded-lg bg-[#e8eddf] px-3 py-2 text-xs font-semibold text-[#52664f]'>
                  All India
                </span>
              </div>

              <div className='space-y-6'>
                {[
                  {
                    label: 'Resolved',
                    count: 864,
                    percent: 69,
                    color: 'bg-[#477b53]',
                  },
                  {
                    label: 'Pending Review',
                    count: 186,
                    percent: 15,
                    color: 'bg-[#d5a34e]',
                  },
                  {
                    label: 'Assigned',
                    count: 124,
                    percent: 10,
                    color: 'bg-[#789b9a]',
                  },
                  {
                    label: 'Under Investigation',
                    count: 74,
                    percent: 6,
                    color: 'bg-[#c98251]',
                  },
                ].map((item) => (
                  <div key={item.label}>
                    <div className='mb-2 flex justify-between gap-3 text-sm'>
                      <span className='font-semibold text-[#52664f]'>
                        {item.label}
                      </span>

                      <span className='text-[#82907b]'>
                        {item.count} ({item.percent}%)
                      </span>
                    </div>

                    <div className='h-3 overflow-hidden rounded-full bg-[#e8eadd]'>
                      <div
                        className={`h-full rounded-full ${item.color}`}
                        style={{ width: `${item.percent}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Data Source Health */}
            <div className='rounded-2xl border border-[#e1e2d4] bg-[#f9f7ed] p-6'>
              <h3 className='font-bold text-[#294936]'>Data Source Health</h3>

              <p className='mt-1 text-sm text-[#82907b]'>
                Satellite data connection status
              </p>

              <div className='mt-7 space-y-6'>
                <div className='flex items-center justify-between gap-3'>
                  <div>
                    <p className='text-sm font-bold text-[#52664f]'>
                      NASA FIRMS
                    </p>
                    <p className='mt-1 text-xs text-[#929b87]'>
                      Satellite observations
                    </p>
                  </div>

                  <span className='rounded-full bg-[#f7edda] px-3 py-1.5 text-xs font-bold text-[#a16d3f]'>
                    Demo
                  </span>
                </div>

                <div className='h-px bg-[#e7e6da]' />

                <div className='flex items-center justify-between gap-3'>
                  <div>
                    <p className='text-sm font-bold text-[#52664f]'>
                      ISRO / NRSC
                    </p>
                    <p className='mt-1 text-xs text-[#929b87]'>
                      Official data source
                    </p>
                  </div>

                  <span className='rounded-full bg-[#eeeee5] px-3 py-1.5 text-xs font-semibold text-[#82907b]'>
                    Not connected
                  </span>
                </div>

                <div className='border-t border-[#e7e6da] pt-4'>
                  <p className='text-xs text-[#929b87]'>Last successful sync</p>

                  <p className='mt-1 text-sm font-bold text-[#52664f]'>
                    Sample data only
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* State Summary and Recent Activity */}
          <section className='grid gap-6 xl:grid-cols-2'>
            {/* State-wise Observations */}
            <div className='rounded-2xl border border-[#e1e2d4] bg-[#f9f7ed] p-6'>
              <h3 className='font-bold text-[#294936]'>
                State-wise Observations
              </h3>

              <p className='mt-1 text-sm text-[#82907b]'>
                Sample observation distribution across states
              </p>

              <div className='mt-7 space-y-6'>
                {states.map((state) => (
                  <div key={state.name}>
                    <div className='mb-2 flex justify-between gap-3 text-sm'>
                      <span className='font-semibold text-[#52664f]'>
                        {state.name}
                      </span>

                      <span className='text-[#82907b]'>{state.count}</span>
                    </div>

                    <div className='h-2.5 overflow-hidden rounded-full bg-[#e8eadd]'>
                      <div
                        className='h-full rounded-full bg-[#58805b]'
                        style={{ width: `${state.percent}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent Activity */}
            <div className='rounded-2xl border border-[#e1e2d4] bg-[#f9f7ed] p-6'>
              <div className='flex items-center justify-between gap-3'>
                <div>
                  <h3 className='font-bold text-[#294936]'>Recent Activity</h3>

                  <p className='mt-1 text-sm text-[#82907b]'>
                    Latest incident updates
                  </p>
                </div>

                <Link
                  href='/incidents'
                  className='text-sm font-bold text-[#477b53] hover:underline'
                >
                  View all →
                </Link>
              </div>

              <div className='mt-5 divide-y divide-[#e7e6da]'>
                {activities.map((activity, index) => (
                  <div
                    key={index}
                    className='py-4'
                  >
                    <div className='flex items-start justify-between gap-3'>
                      <div>
                        <p className='text-sm font-semibold text-[#52664f]'>
                          {activity.title}
                        </p>

                        <p className='mt-1 text-xs text-[#929b87]'>
                          {activity.location} · {activity.time}
                        </p>
                      </div>

                      <span className='shrink-0 rounded-full bg-[#e8eddf] px-2.5 py-1 text-xs font-semibold text-[#52664f]'>
                        {activity.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Footer */}
          <footer className='border-t border-[#dedfce] pt-6 text-center text-xs text-[#929b87]'>
            EcoTrack © 2026 · Monitor. Detect. Respond. Protect.
          </footer>
        </div>
      </main>
    </div>
  );
}
