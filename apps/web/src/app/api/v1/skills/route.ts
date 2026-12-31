import { listSkills } from '../../../../lib/content/public-content';
import { respondPublic } from '../../../../lib/http/respond';

export function GET(): Promise<Response> {
  return respondPublic(listSkills);
}
