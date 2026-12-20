// One-time seed script for Cyber Aliens Supabase database
// Usage: SUPABASE_SECRET_KEY=sb_secret_... node scripts/seed-supabase.mjs
// (Run AFTER executing supabase/schema.sql in Supabase Dashboard -> SQL Editor)

import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = process.env.VITE_SUPABASE_URL || 'https://ttnuaxltxsjtxpecsjbj.supabase.co';
const SUPABASE_SECRET_KEY = process.env.SUPABASE_SECRET_KEY;

if (!SUPABASE_SECRET_KEY) {
  console.error('Missing SUPABASE_SECRET_KEY environment variable.');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SECRET_KEY, {
  auth: { autoRefreshToken: false, persistSession: false }
});

const PARTNERS = [
  {
    email: 'abiram@cyberaliens.in',
    password: 'AbiramAdmin#2026',
    meta: {
      code: 'CA-P01',
      name: 'Abiram T Bijoy',
      title: 'Partner & Software Lead',
      role: 'ADMIN',
      partner_focus: 'SOFTWARE_AUTOMATION',
      role_category: 'Software & Automation',
      node: 'KOCHI HQ',
      hub: 'Cyber Aliens HQ, Kochi',
      avatar: 'https://cyberaliens.in/team/Abiram%20T%20Bijoy.png',
      skills: ['Business Process Automation', 'Platform Development', 'Full-Stack Web Development', 'WordPress & APIs']
    }
  },
  {
    email: 'sai@cyberaliens.in',
    password: 'SaiAdmin#2026',
    meta: {
      code: 'CA-P02',
      name: 'Sai Krishna',
      title: 'Partner & Business Development',
      role: 'ADMIN',
      partner_focus: 'GROWTH_STRATEGY',
      role_category: 'Business Development',
      node: 'KOCHI HQ',
      hub: 'Cyber Aliens HQ, Kochi',
      avatar: 'https://cyberaliens.in/team/Sai%20krishna.jpeg',
      skills: ['Business Growth', 'Client Strategy', 'Founder Outreach', 'Social Media for Founders']
    }
  },
  {
    email: 'asna@cyberaliens.in',
    password: 'AsnaAdmin#2026',
    meta: {
      code: 'CA-P03',
      name: 'Fathima Asna',
      title: 'Partner & Business Development',
      role: 'ADMIN',
      partner_focus: 'CLIENT_OPERATIONS',
      role_category: 'Client Relations',
      node: 'KOCHI HQ',
      hub: 'Cyber Aliens HQ, Kochi',
      avatar: 'https://cyberaliens.in/team/Asna.png',
      skills: ['Client Relations', 'Account Growth', 'Discovery Operations', 'Brand Partnerships']
    }
  }
];

async function seed() {
  console.log('Seeding Cyber Aliens Partner Admins...');
  const partnerIds = {};

  for (const p of PARTNERS) {
    const { data: existingUsers } = await supabase.auth.admin.listUsers();
    let user = existingUsers?.users?.find(u => u.email?.toLowerCase() === p.email.toLowerCase());

    if (!user) {
      const { data, error } = await supabase.auth.admin.createUser({
        email: p.email,
        password: p.password,
        email_confirm: true,
        user_metadata: p.meta
      });
      if (error) {
        console.error(`Failed to create ${p.email}:`, error.message);
        continue;
      }
      user = data.user;
      console.log(`Created partner auth + profile: ${p.meta.name} (${p.email})`);
    } else {
      console.log(`Partner already exists: ${p.email}`);
    }
    partnerIds[p.email] = user.id;
  }

  // Seed initial projects if empty
  const { data: existingProjects } = await supabase.from('projects').select('id').limit(1);
  if (!existingProjects || existingProjects.length === 0) {
    const { data: insertedProjects, error: projErr } = await supabase
      .from('projects')
      .insert([
        {
          slug: '42souls-automation-suite',
          title: '42Souls Automation Suite',
          client: '42Souls Enterprises Pvt. Ltd.',
          discipline: 'Business Process Automation',
          leads: ['Abiram T.'],
          progress_percent: 84,
          eta_date: 'Jan 15',
          status: 'IN_PROGRESS',
          health: 'OPTIMAL',
          budget_display: '₹6.5L',
          description: 'End-to-end CRM, invoicing, and automated content distribution pipelines.',
          owner_id: partnerIds['abiram@cyberaliens.in'] || null
        },
        {
          slug: 'starlet-5-0',
          title: 'STARLET 5.0',
          client: 'Mind Empowered NGO',
          discipline: 'Platform Development',
          leads: ['Fathima A.', 'Abiram T.'],
          progress_percent: 92,
          eta_date: 'Jan 08',
          status: 'CLIENT_REVIEW',
          health: 'OPTIMAL',
          budget_display: '₹3.2L (Impact)',
          description: 'Youth empowerment and mental health awareness platform co-created with Mind Empowered NGO.',
          owner_id: partnerIds['asna@cyberaliens.in'] || null
        },
        {
          slug: 'dhriti-v2',
          title: 'Dhriti Platform v2',
          client: 'Mind Empowered NGO',
          discipline: 'Web & App Design',
          leads: ['Abiram T.', 'Fathima A.'],
          progress_percent: 76,
          eta_date: 'Jan 24',
          status: 'IN_PROGRESS',
          health: 'OPTIMAL',
          budget_display: '₹2.8L (Impact)',
          description: 'Community mental health portal and interactive QPR training games.',
          owner_id: partnerIds['abiram@cyberaliens.in'] || null
        }
      ])
      .select();

    if (projErr) {
      console.error('Project seed error:', projErr.message);
    } else if (insertedProjects?.length) {
      console.log(`Seeded ${insertedProjects.length} projects.`);
      await supabase.from('tasks').insert([
        {
          title: 'Build webhook orchestrator for automated lead triage',
          project_id: insertedProjects[0].id,
          project_title: insertedProjects[0].title,
          assigned_to_id: partnerIds['abiram@cyberaliens.in'] || null,
          assigned_to_name: 'Abiram T Bijoy',
          role_tag: 'ADMIN',
          status: 'IN_PROGRESS',
          priority: 'CRITICAL',
          estimate_hours: 6,
          logged_hours: 4.5,
          description: 'Connect cyberaliens.in/proposal form submissions directly to WhatsApp + CRM pipeline.'
        },
        {
          title: 'Client discovery & Mind Empowered NGO sign-off',
          project_id: insertedProjects[1].id,
          project_title: insertedProjects[1].title,
          assigned_to_id: partnerIds['asna@cyberaliens.in'] || null,
          assigned_to_name: 'Fathima Asna',
          role_tag: 'ADMIN',
          status: 'REVIEW',
          priority: 'HIGH',
          estimate_hours: 5,
          logged_hours: 4.5,
          description: 'Finalize youth onboarding flow and partner review.'
        }
      ]);
    }
  }

  // Seed initial inquiries if empty
  const { data: existingInq } = await supabase.from('inquiries').select('id').limit(1);
  if (!existingInq || existingInq.length === 0) {
    await supabase.from('inquiries').insert([
      {
        company: 'Kochi FinTech Labs',
        project_scope: 'Business Process Automation & Custom Portal',
        email: 'ops@kochifintech.in',
        budget_tier: '₹4L–₹7L',
        urgency: 'HIGH_PRIORITY',
        status: 'NEEDS_TRIAGE',
        assigned_partner_id: partnerIds['abiram@cyberaliens.in'] || null,
        assigned_partner_name: 'Abiram T Bijoy'
      },
      {
        company: 'Veda Wellness Studio',
        project_scope: 'Social Media for Founders & Digital Marketing',
        email: 'founder@vedawellness.in',
        budget_tier: '₹1.5L–₹3L',
        urgency: 'HIGH_PRIORITY',
        status: 'UNDER_REVIEW',
        assigned_partner_id: partnerIds['sai@cyberaliens.in'] || null,
        assigned_partner_name: 'Sai Krishna'
      }
    ]);
    console.log('Seeded initial inquiries.');
  }

  console.log('Done!');
}

seed().catch(err => {
  console.error(err);
  process.exit(1);
});
