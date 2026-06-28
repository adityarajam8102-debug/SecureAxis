import { Request, Response } from 'express';
import dns from 'dns';

export const runMockNmap = async (req: Request, res: Response) => {
  try {
    const { target } = req.body;
    if (!target) return res.status(400).json({ error: 'Target parameter required' });

    // Mock scan output parameters
    const ports = [
      { port: 22, state: 'open', service: 'ssh' },
      { port: 80, state: 'open', service: 'http' },
      { port: 443, state: 'open', service: 'https' },
      { port: 3306, state: 'filtered', service: 'mysql' }
    ];

    return res.status(200).json({
      target,
      scanType: 'SYN Stealth Scan',
      summary: `Nmap scan report for ${target}. Host is up.`,
      ports
    });
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
};

export const runMockWhois = async (req: Request, res: Response) => {
  try {
    const { target } = req.body;
    if (!target) return res.status(400).json({ error: 'Target domain parameter required' });

    const rawWhois = `
Domain Name: ${target.toUpperCase()}
Registry Domain ID: 2282828282_DOMAIN_COM-VRSN
Registrar WHOIS Server: whois.godaddy.com
Registrar URL: http://www.godaddy.com
Updated Date: 2026-01-10T12:00:00Z
Creation Date: 2012-05-15T18:30:00Z
Registry Expiry Date: 2028-05-15T18:30:00Z
Registrar: GoDaddy.com, LLC
Registrant State/Province: California
Registrant Country: US
Name Server: NS1.SECUREAXIS.IO
Name Server: NS2.SECUREAXIS.IO
`;

    return res.status(200).json({ target, whoisText: rawWhois.trim() });
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
};

export const runDnsLookup = async (req: Request, res: Response) => {
  try {
    const { target } = req.body;
    if (!target) return res.status(400).json({ error: 'Target domain address required' });

    dns.resolve(target, 'A', (err, addresses) => {
      if (err) {
        return res.status(400).json({ error: `DNS query failed: ${err.message}` });
      }
      return res.status(200).json({ domain: target, records: addresses });
    });
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
};

export const findSubdomains = async (req: Request, res: Response) => {
  try {
    const { domain } = req.body;
    if (!domain) return res.status(400).json({ error: 'Domain parameter required' });

    const subdomains = [
      { subdomain: `api.${domain}`, type: 'CNAME', target: 'aws.elb.com' },
      { subdomain: `vpn.${domain}`, type: 'A', target: '185.190.140.2' },
      { subdomain: `dev.${domain}`, type: 'A', target: '192.168.12.90' },
      { subdomain: `mail.${domain}`, type: 'MX', target: 'mail.google.com' }
    ];

    return res.status(200).json({ domain, subdomains });
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
};

// CVSS Calculator
export const calculateCvss = async (req: Request, res: Response) => {
  try {
    const { AV, AC, PR, UI, S, C, I, A } = req.body;
    if (!AV || !AC || !PR || !UI || !S || !C || !I || !A) {
      return res.status(400).json({ error: 'Missing metric parameters for CVSS calculation' });
    }

    // Weight matrices for CVSS 3.1 base calculations
    const avWeights: Record<string, number> = { N: 0.85, A: 0.62, L: 0.55, P: 0.2 };
    const acWeights: Record<string, number> = { H: 0.44, L: 0.77 };
    const prWeights: Record<string, Record<string, number>> = {
      U: { N: 0.85, L: 0.62, H: 0.27 }, // Scope Unchanged
      C: { N: 0.85, L: 0.68, H: 0.5 }   // Scope Changed
    };
    const uiWeights: Record<string, number> = { N: 0.85, R: 0.62 };
    const ciaWeights: Record<string, number> = { N: 0, L: 0.22, H: 0.56 };

    const av = avWeights[AV] || 0.85;
    const ac = acWeights[AC] || 0.77;
    const pr = prWeights[S === 'C' ? 'C' : 'U'][PR] || 0.85;
    const ui = uiWeights[UI] || 0.85;
    const c = ciaWeights[C] || 0;
    const i = ciaWeights[I] || 0;
    const a = ciaWeights[A] || 0;

    const exploitability = 8.22 * av * ac * pr * ui;
    const iss = 1 - (1 - c) * (1 - i) * (1 - a);
    
    let impact = 0;
    if (S === 'U') {
      impact = 6.42 * iss;
    } else {
      impact = 7.52 * (iss - 0.029) - 3.25 * Math.pow(iss - 0.02, 15);
    }

    let baseScore = 0;
    if (impact <= 0) {
      baseScore = 0;
    } else {
      if (S === 'U') {
        baseScore = Math.min(impact + exploitability, 10);
      } else {
        baseScore = Math.min(1.08 * (impact + exploitability), 10);
      }
    }

    // Round up to nearest 1 decimal point
    baseScore = Math.ceil(baseScore * 10) / 10;

    let severity = 'None';
    if (baseScore >= 0.1 && baseScore <= 3.9) severity = 'Low';
    else if (baseScore >= 4.0 && baseScore <= 6.9) severity = 'Medium';
    else if (baseScore >= 7.0 && baseScore <= 8.9) severity = 'High';
    else if (baseScore >= 9.0 && baseScore <= 10.0) severity = 'Critical';

    return res.status(200).json({
      score: baseScore,
      severity,
      vectorString: `CVSS:3.1/AV:${AV}/AC:${AC}/PR:${PR}/UI:${UI}/S:${S}/C:${C}/I:${I}/A:${A}`
    });
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
};
