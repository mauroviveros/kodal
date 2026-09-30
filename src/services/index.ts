// Composition root: the only place that reads the environment and decides which
// concrete implementation each port gets. Everything else receives its dependencies.
import { IP_HASH_SECRET, MAIL_FROM, MAIL_TRANSPORT, RESEND_API_KEY, SMTP_HOST, SMTP_PORT } from "astro:env/server";
import { activationCodeEmail } from "@/emails/activation-code";
import { createMailer } from "@/mail";
import { createEditAccessRepository } from "@/repositories/edit-access";
import { createMedalsRepository } from "@/repositories/medals";
import { createScansRepository } from "@/repositories/scans";
import { createAvatarStorage } from "@/storage/avatars";
import { supabase } from "@/supabase/client";
import { supabaseAdmin } from "@/supabase/server";
import { hmacSha256Hex, randomCode, randomToken, sha256Hex } from "@/utils/crypto";
import { processAvatar } from "@/utils/image";
import { createActivationService } from "./activation";
import { createEditAccessService } from "./edit-access";
import { createScanService } from "./scans";

const medals = createMedalsRepository(supabase);
const editAccessRepository = createEditAccessRepository(supabaseAdmin);

const mailer = createMailer({
  transport: MAIL_TRANSPORT,
  from: MAIL_FROM,
  smtpHost: SMTP_HOST,
  smtpPort: SMTP_PORT,
  resendApiKey: RESEND_API_KEY,
});

export const profiles = medals;

export const scans = createScanService({
  scans: createScansRepository(supabaseAdmin),
  hashIp: (ip) => hmacSha256Hex(IP_HASH_SECRET, ip),
});

export const editAccess = createEditAccessService({
  repo: editAccessRepository,
  mailer,
  codeEmail: activationCodeEmail,
  hash: sha256Hex,
  generateCode: () => randomCode(6),
  generateToken: randomToken,
});

export const activation = createActivationService({
  repo: editAccessRepository,
  storage: createAvatarStorage(supabaseAdmin),
  hash: sha256Hex,
  processAvatar,
});

/** HMAC of an IP, for rate limiting and audit without storing the address. */
export const hashIp = (ip: string) => hmacSha256Hex(IP_HASH_SECRET, ip);
