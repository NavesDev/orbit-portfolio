import { listSkills } from '../../../../lib/content/public-content';
import { readLocale } from '../../../../lib/http/query';
import { respondPublic } from '../../../../lib/http/respond';

export function GET(request: Request): Promise<Response> {
  return respondPublic(async () => listSkills(readLocale(request)));
}
