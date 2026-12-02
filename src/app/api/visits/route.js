import { NextResponse } from 'next/server';
import connectDB from '../../../../lib/mongodb';
import Visit from '../../../../models/Visits';
import rateLimit from '../../../../lib/rateLimit';
import { requireAdmin } from '../../../../lib/security';
import { PRIVATE_NO_STORE_HEADERS } from '../../../../lib/cache';

const postLimiter = rateLimit({ interval: 60 * 1000, uniqueTokenPerInterval: 500 });
const getLimiter = rateLimit({ interval: 60 * 1000, uniqueTokenPerInterval: 200 });

const BOT_UA_PATTERN =
  /bot|crawl|spider|slurp|mediapartners|facebookexternalhit|whatsapp|telegrambot|twitterbot|linkedinbot|slackbot|discordbot|headlesschrome|puppeteer|playwright|lighthouse|pagespeed|vercel-|uptimerobot|pingdom|curl\/|wget\/|python-requests|axios\/|node-fetch|go-http-client|postmanruntime/i;

const ADMIN_PATH_PREFIXES = [
  '/admin',
  '/Dashboard',
  '/addCategory',
  '/addCertificate',
  '/addExperience',
  '/addHeader',
  '/addProject',
  '/addSkill',
  '/allCategories',
  '/allCertificates',
  '/allExperiences',
  '/allFeedbacks',
  '/allHeaders',
  '/allProjects',
  '/allSkills',
  '/blog/admin-posts',
  '/blog/create-post-open',
  '/contacts',
  '/pending-questions',
  '/Subscribe-Page',
  '/updateCategory',
  '/updateCertificates',
  '/updateExperience',
  '/updateHeader',
  '/updateProject',
  '/updateSkill',
  '/visits',
  '/sign-in',
];

const isAdminPath = (pathname) =>
  ADMIN_PATH_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(prefix + '/')
  );

const safeDecode = (value) => {
  if (!value) return '';
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
};

const fetchWithTimeout = async (resource, options = {}) => {
  const { timeout = 3000 } = options;
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeout);

  try {
    const response = await fetch(resource, {
      ...options,
      signal: controller.signal,
    });
    clearTimeout(id);
    return response;
  } catch (error) {
    clearTimeout(id);
    throw error;
  }
};

const getFlagEmoji = (countryCode) => {
  if (!countryCode || countryCode === 'Unknown') return '🌍';
  if (countryCode === 'Local') return '🏠';
  if (!/^[A-Za-z]{2}$/.test(countryCode)) return '🌍';

  const codePoints = countryCode
    .toUpperCase()
    .split('')
    .map((char) => 0x1f1e6 - 65 + char.charCodeAt(0));

  return String.fromCodePoint(...codePoints);
};

const countryNameFormatter = new Intl.DisplayNames(['en'], { type: 'region' });

const resolveCountryName = (country, countryCode) => {
  if (country && country !== 'Unknown') return country;

  if (
    countryCode &&
    countryCode !== 'Unknown' &&
    countryCode !== 'Local' &&
    /^[A-Za-z]{2}$/.test(countryCode)
  ) {
    try {
      return countryNameFormatter.of(countryCode.toUpperCase()) || countryCode.toUpperCase();
    } catch {
      return countryCode.toUpperCase();
    }
  }

  return 'Unknown';
};

const buildLocation = ({
  country = 'Unknown',
  city = 'Unknown',
  region = 'Unknown',
  latitude = 0,
  longitude = 0,
  countryCode = 'Unknown',
  countryFlagEmoji,
  countryFlagImg,
} = {}) => {
  const normalizedCountryCode =
    countryCode && countryCode.toLowerCase() !== 'unknown'
      ? countryCode.toUpperCase()
      : 'Unknown';

  return {
    country: resolveCountryName(country, normalizedCountryCode),
    city: city || 'Unknown',
    region: region || 'Unknown',
    latitude: Number(latitude) || 0,
    longitude: Number(longitude) || 0,
    countryCode: normalizedCountryCode,
    countryFlagEmoji: countryFlagEmoji || getFlagEmoji(normalizedCountryCode),
    countryFlagImg:
      countryFlagImg ||
      (normalizedCountryCode !== 'Unknown' && normalizedCountryCode !== 'Local'
        ? `https://flagcdn.com/w20/${normalizedCountryCode.toLowerCase()}.png`
        : null),
  };
};

const UNKNOWN_LOCATION = buildLocation();
const LOCAL_LOCATION = buildLocation({
  country: 'Local',
  city: 'Local',
  region: 'Local',
  countryCode: 'Local',
});

const isPrivateOrLocalIp = (ip) => {
  if (!ip || ip === 'unknown') return true;

  return (
    ip === '127.0.0.1' ||
    ip === '::1' ||
    ip.startsWith('192.168.') ||
    ip.startsWith('10.') ||
    /^172\.(1[6-9]|2\d|3[0-1])\./.test(ip)
  );
};

const normalizeIp = (rawIp) => {
  if (!rawIp) return 'unknown';

  let ip = rawIp.split(',')[0].trim();

  if (ip.startsWith('::ffff:')) ip = ip.slice(7);
  if (ip.startsWith('[') && ip.includes(']')) ip = ip.slice(1, ip.indexOf(']'));
  if (/^\d{1,3}(\.\d{1,3}){3}:\d+$/.test(ip)) ip = ip.split(':')[0];

  return ip || 'unknown';
};

const getClientIp = (request) => {
  const headerCandidates = [
    request.headers.get('x-vercel-forwarded-for'),
    request.headers.get('cf-connecting-ip'),
    request.headers.get('x-forwarded-for'),
    request.headers.get('x-real-ip'),
    request.headers.get('x-client-ip'),
  ];

  for (const candidate of headerCandidates) {
    const ip = normalizeIp(candidate);
    if (ip !== 'unknown') return ip;
  }

  return 'unknown';
};

const getLocationFromHeaders = (request) => {
  const countryCode = request.headers.get('x-vercel-ip-country');
  const countryName = safeDecode(request.headers.get('x-vercel-ip-country-name'));
  const region = safeDecode(request.headers.get('x-vercel-ip-country-region'));
  const city = safeDecode(request.headers.get('x-vercel-ip-city'));
  const latitude = request.headers.get('x-vercel-ip-latitude');
  const longitude = request.headers.get('x-vercel-ip-longitude');

  if (!countryCode && !countryName) return null;

  return buildLocation({
    country: countryName || 'Unknown',
    city: city || 'Unknown',
    region: region || 'Unknown',
    latitude,
    longitude,
    countryCode: countryCode || 'Unknown',
  });
};

const hasMeaningfulLocation = (location) => {
  if (!location) return false;
  return Boolean(
    (location.country && location.country !== 'Unknown') ||
      (location.countryCode && location.countryCode !== 'Unknown') ||
      (location.city && location.city !== 'Unknown')
  );
};

const getLocationFromIpApi = async (ip) => {
  const response = await fetchWithTimeout(`https://ipapi.co/${encodeURIComponent(ip)}/json/`, {
    timeout: 2500,
  });
  if (!response.ok) return null;

  const data = await response.json();
  if (data.error || (!data.country_name && !data.country_code && !data.city)) return null;

  return buildLocation({
    country: data.country_name || 'Unknown',
    city: data.city || 'Unknown',
    region: data.region || 'Unknown',
    latitude: data.latitude || 0,
    longitude: data.longitude || 0,
    countryCode: data.country_code || 'Unknown',
  });
};

const getLocationFromIpWhoIs = async (ip) => {
  const response = await fetchWithTimeout(`https://ipwho.is/${encodeURIComponent(ip)}`, {
    timeout: 2500,
  });
  if (!response.ok) return null;

  const data = await response.json();
  if (!data.success || (!data.country && !data.country_code)) return null;

  return buildLocation({
    country: data.country || 'Unknown',
    city: data.city || 'Unknown',
    region: data.region || 'Unknown',
    latitude: data.latitude || 0,
    longitude: data.longitude || 0,
    countryCode: data.country_code || 'Unknown',
  });
};

const getLocationFromIP = async (ip, request) => {
  try {
    if (isPrivateOrLocalIp(ip)) return LOCAL_LOCATION;

    const headerLocation = getLocationFromHeaders(request);
    if (hasMeaningfulLocation(headerLocation)) return headerLocation;

    try {
      const ipApiLocation = await getLocationFromIpApi(ip);
      if (hasMeaningfulLocation(ipApiLocation)) return ipApiLocation;
    } catch {}

    try {
      const ipWhoLocation = await getLocationFromIpWhoIs(ip);
      if (hasMeaningfulLocation(ipWhoLocation)) return ipWhoLocation;
    } catch {}
  } catch {}

  return UNKNOWN_LOCATION;
};

// Accurate UA parsing: check specific browsers/OSes BEFORE generic Chrome/Safari/Linux/macOS
const parseUserAgent = (userAgent = '') => {
  const ua = userAgent.toLowerCase();

  let device = 'desktop';
  const tabletPatterns = [
    /ipad/i,
    /android(?!.*mobile)/i,
    /tablet/i,
    /kindle|playbook|silk|touchpad|surface/i,
  ];
  const mobilePatterns = [
    /iphone|ipod|android.*mobile|windows phone|blackberry|opera mini|iemobile|mobile/i,
  ];

  if (tabletPatterns.some((p) => p.test(ua))) {
    device = 'tablet';
  } else if (mobilePatterns.some((p) => p.test(ua))) {
    device = 'mobile';
  }

  let browser = 'Other';
  const browserPatterns = [
    { pattern: /edg\/|edga\/|edgios\/|edge\//i, name: 'Edge' },
    { pattern: /opr\/|opera/i, name: 'Opera' },
    { pattern: /samsungbrowser/i, name: 'Samsung Internet' },
    { pattern: /ucbrowser|uc browser/i, name: 'UC Browser' },
    { pattern: /vivaldi/i, name: 'Vivaldi' },
    { pattern: /brave/i, name: 'Brave' },
    { pattern: /firefox|fxios|fennec/i, name: 'Firefox' },
    { pattern: /chrome|chromium|crios/i, name: 'Chrome' },
    { pattern: /safari/i, name: 'Safari' },
    { pattern: /msie|trident/i, name: 'Internet Explorer' },
  ];

  for (const { pattern, name } of browserPatterns) {
    if (pattern.test(ua)) {
      browser = name;
      break;
    }
  }

  // IMPORTANT: Check iOS BEFORE macOS, and Android BEFORE Linux!
  let os = 'Other';
  const osPatterns = [
    { pattern: /iphone|ipad|ipod/i, name: 'iOS' },
    { pattern: /android/i, name: 'Android' },
    { pattern: /windows nt|windows phone/i, name: 'Windows' },
    { pattern: /macintosh|mac os x/i, name: 'macOS' },
    { pattern: /cros/i, name: 'Chrome OS' },
    { pattern: /linux/i, name: 'Linux' },
  ];

  for (const { pattern, name } of osPatterns) {
    if (pattern.test(ua)) {
      os = name;
      break;
    }
  }

  return { device, browser, os };
};

const normalizePathname = (rawUrl) => {
  if (!rawUrl || typeof rawUrl !== 'string') return '/';
  try {
    const parsed = rawUrl.startsWith('http')
      ? new URL(rawUrl)
      : new URL(rawUrl, 'https://as-portfolio-ten.vercel.app');
    const clean = parsed.pathname.replace(/\/+$/, '') || '/';
    return clean.slice(0, 200);
  } catch {
    return '/';
  }
};

const normalizeReferrer = (rawReferrer, requestHost) => {
  if (!rawReferrer || typeof rawReferrer !== 'string') return 'Direct';
  try {
    const parsed = new URL(rawReferrer);
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase();
    if (!host) return 'Direct';
    if (
      requestHost &&
      host === requestHost.replace(/^www\./, '').toLowerCase().split(':')[0]
    ) {
      return 'Direct';
    }
    if (host === 'localhost' || host === '127.0.0.1') return 'Direct';
    return host;
  } catch {
    return 'Direct';
  }
};

const allowedOrigin =
  process.env.NEXT_PUBLIC_ALLOWED_ORIGINS ||
  process.env.NEXT_PUBLIC_BASE_URL ||
  'https://as-portfolio-ten.vercel.app';

const corsHeaders = {
  'Access-Control-Allow-Origin': allowedOrigin,
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  'Access-Control-Allow-Credentials': 'true',
};

export async function OPTIONS() {
  return NextResponse.json({}, { headers: corsHeaders });
}

export async function POST(request) {
  try {
    const ip = getClientIp(request);
    if (await postLimiter.check(ip, 30)) {
      return NextResponse.json(
        { error: 'Rate limit exceeded. Please try again later.' },
        { status: 429, headers: corsHeaders }
      );
    }

    const body = await request.json().catch(() => null);
    if (!body || !body.sessionId || !body.url) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400, headers: corsHeaders }
      );
    }

    const ua = String(body.userAgent || request.headers.get('user-agent') || '');
    if (BOT_UA_PATTERN.test(ua)) {
      return NextResponse.json(
        { success: true, ignored: 'bot' },
        { headers: corsHeaders }
      );
    }

    const cleanPath = normalizePathname(body.url);
    if (isAdminPath(cleanPath)) {
      return NextResponse.json(
        { success: true, ignored: 'admin' },
        { headers: corsHeaders }
      );
    }

    const sessionId = String(body.sessionId).trim().slice(0, 128);
    const visitorId = body.visitorId
      ? String(body.visitorId).trim().slice(0, 128)
      : undefined;
    const cleanReferrer = normalizeReferrer(
      body.referrer,
      request.headers.get('host')
    );

    await connectDB();

    const now = new Date();
    let visit = await Visit.findOne({ sessionId });

    if (!visit) {
      const location = await getLocationFromIP(ip, request);
      const { device, browser, os } = parseUserAgent(ua);

      visit = new Visit({
        ip,
        userAgent: ua.slice(0, 500),
        location,
        sessionId,
        visitorId,
        pageViews: [{ url: cleanPath, timestamp: now, duration: 0 }],
        referrer: cleanReferrer,
        device,
        browser,
        os,
        sessionStart: now,
        lastActivity: now,
        totalDuration: 0,
        isActive: true,
      });
    } else {
      // Avoid duplicate consecutive pageViews within 3 seconds (React StrictMode)
      const lastView = visit.pageViews[visit.pageViews.length - 1];
      const isDuplicate =
        lastView &&
        lastView.url === cleanPath &&
        now.getTime() - new Date(lastView.timestamp).getTime() < 3000;

      if (!isDuplicate) {
        visit.pageViews.push({ url: cleanPath, timestamp: now, duration: 0 });
      }
      visit.lastActivity = now;

      if (visitorId && !visit.visitorId) visit.visitorId = visitorId;
      if (ip !== 'unknown' && visit.ip === 'unknown') visit.ip = ip;
      if (!hasMeaningfulLocation(visit.location)) {
        const location = await getLocationFromIP(ip, request);
        if (hasMeaningfulLocation(location)) visit.location = location;
      }
    }

    await visit.save();

    return NextResponse.json(
      {
        success: true,
        message: 'Visit tracked successfully',
        visitId: visit._id,
      },
      { headers: corsHeaders }
    );
  } catch (error) {
    console.error('Error tracking visit:', error);
    return NextResponse.json(
      { error: 'Failed to track visit' },
      { status: 500, headers: corsHeaders }
    );
  }
}

export async function GET(request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const ip = getClientIp(request);
    if (await getLimiter.check(ip, 60)) {
      return NextResponse.json(
        { error: 'Rate limit exceeded. Please try again later.' },
        { status: 429, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    await connectDB();

    const { searchParams } = new URL(request.url);
    const page = Math.max(1, parseInt(searchParams.get('page'), 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get('limit'), 10) || 8));
    const country = searchParams.get('country');
    const device = searchParams.get('device');
    const days = Math.min(365, Math.max(1, parseInt(searchParams.get('days'), 10) || 30));

    const skip = (page - 1) * limit;
    const dateFilter = new Date();
    dateFilter.setDate(dateFilter.getDate() - days);

    const baseDateMatch = { createdAt: { $gte: dateFilter } };
    const matchQuery = { ...baseDateMatch };

    if (country && country !== 'all') {
      matchQuery['location.country'] = country;
    }
    if (device && device !== 'all') {
      matchQuery.device = device;
    }

    const [
      visitorStatsAgg,
      totalPageViewsAgg,
      bounceCount,
      visitorsByCountry,
      availableCountriesAgg,
      avgSessionDuration,
      pageViewsOverTime,
      deviceBreakdown,
      browserBreakdown,
      topPages,
      recentVisits,
      totalVisitsCount,
    ] = await Promise.all([
      // Real Unique Visitors + Real New vs Returning Visitors
      Visit.aggregate([
        { $match: matchQuery },
        {
          $group: {
            _id: { $ifNull: ['$visitorId', '$ip'] },
            sessionsCount: { $sum: 1 },
          },
        },
        {
          $group: {
            _id: null,
            uniqueVisitors: { $sum: 1 },
            returningVisitors: {
              $sum: { $cond: [{ $gt: ['$sessionsCount', 1] }, 1, 0] },
            },
            newVisitors: {
              $sum: { $cond: [{ $eq: ['$sessionsCount', 1] }, 1, 0] },
            },
          },
        },
      ]),

      // Real total page views across ALL pages (not just top 10)
      Visit.aggregate([
        { $match: matchQuery },
        {
          $group: {
            _id: null,
            totalPageViews: { $sum: { $size: { $ifNull: ['$pageViews', []] } } },
          },
        },
      ]),

      // Real bounce count: 1 page view and < 15 seconds active duration
      Visit.countDocuments({
        ...matchQuery,
        $expr: { $lte: [{ $size: { $ifNull: ['$pageViews', []] } }, 1] },
        totalDuration: { $lt: 15 },
      }),

      Visit.aggregate([
        { $match: matchQuery },
        {
          $group: {
            _id: '$location.country',
            count: { $sum: 1 },
            countryCode: { $first: '$location.countryCode' },
            countryFlagEmoji: { $first: '$location.countryFlagEmoji' },
            countryFlagImg: { $first: '$location.countryFlagImg' },
          },
        },
        { $sort: { count: -1 } },
        { $limit: 20 },
      ]),

      // All countries in date range for the filter dropdown
      Visit.distinct('location.country', baseDateMatch),

      // Sanity-bounded duration (exclude legacy corrupted multi-day durations > 2h)
      Visit.aggregate([
        {
          $match: {
            ...matchQuery,
            totalDuration: { $gt: 0, $lte: 7200 },
          },
        },
        {
          $group: {
            _id: null,
            avgDuration: { $avg: '$totalDuration' },
            maxDuration: { $max: '$totalDuration' },
            minDuration: { $min: '$totalDuration' },
          },
        },
      ]),

      Visit.aggregate([
        { $match: matchQuery },
        {
          $group: {
            _id: {
              $dateToString: {
                format: '%Y-%m-%d',
                date: '$createdAt',
                timezone: 'UTC',
              },
            },
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
        { $limit: 90 },
      ]),

      Visit.aggregate([
        { $match: matchQuery },
        { $group: { _id: '$device', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),

      Visit.aggregate([
        { $match: matchQuery },
        { $group: { _id: '$browser', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 10 },
      ]),

      Visit.aggregate([
        { $match: matchQuery },
        { $unwind: '$pageViews' },
        {
          $group: {
            _id: '$pageViews.url',
            count: { $sum: 1 },
            avgDuration: { $avg: '$pageViews.duration' },
          },
        },
        { $sort: { count: -1 } },
        { $limit: 10 },
      ]),

      Visit.find(matchQuery)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .select('ip location device browser os referrer sessionStart totalDuration createdAt pageViews')
        .lean(),

      Visit.countDocuments(matchQuery),
    ]);

    const uniqueVisitors = visitorStatsAgg[0]?.uniqueVisitors || 0;
    const newVisitors = visitorStatsAgg[0]?.newVisitors || 0;
    const returningVisitors = visitorStatsAgg[0]?.returningVisitors || 0;
    const realTotalPageViews = totalPageViewsAgg[0]?.totalPageViews || 0;
    const realBounceRate =
      totalVisitsCount > 0 ? Math.round((bounceCount / totalVisitsCount) * 100) : 0;

    const enhancedVisitorsByCountry = visitorsByCountry.map((entry) => ({
      ...entry,
      country: entry._id || 'Unknown',
      flag: entry.countryFlagEmoji || getFlagEmoji(entry.countryCode),
      countryFlagImg: entry.countryFlagImg || null,
      countryCode: entry.countryCode || 'Unknown',
    }));

    const availableCountries = availableCountriesAgg
      .filter((c) => typeof c === 'string' && c.trim() !== '')
      .sort((a, b) => a.localeCompare(b));

    return NextResponse.json(
      {
        totalVisitors: uniqueVisitors,
        totalVisits: totalVisitsCount,
        avgSessionDuration: Math.round(avgSessionDuration[0]?.avgDuration || 0),
        maxSessionDuration: Math.round(avgSessionDuration[0]?.maxDuration || 0),
        minSessionDuration: Math.round(avgSessionDuration[0]?.minDuration || 0),
        visitorsByCountry: enhancedVisitorsByCountry,
        availableCountries,
        pageViewsOverTime,
        deviceBreakdown,
        browserBreakdown,
        topPages,
        recentVisits,
        stats: {
          totalPageViews: realTotalPageViews,
          bounceRate: realBounceRate,
          newVsReturning: {
            new: newVisitors,
            returning: returningVisitors,
          },
        },
        pagination: {
          page,
          limit,
          totalPages: Math.max(1, Math.ceil(totalVisitsCount / limit)),
          totalItems: totalVisitsCount,
          hasNext: page < Math.ceil(totalVisitsCount / limit),
          hasPrev: page > 1,
        },
        filters: { country, device, days },
        lastUpdated: new Date().toISOString(),
        dataRange: `${days} days`,
      },
      {
        headers: {
          ...corsHeaders,
          ...PRIVATE_NO_STORE_HEADERS,
        },
      }
    );
  } catch (error) {
    console.error('Error fetching analytics:', error);
    return NextResponse.json(
      { error: 'Failed to fetch analytics' },
      { status: 500, headers: PRIVATE_NO_STORE_HEADERS }
    );
  }
}
