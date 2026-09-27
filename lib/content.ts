export { projects } from './projects';
export { readAbout as getAbout } from './content-files';
import { readCollection } from './content-files';
export const getPosts = () => readCollection('blog');
export const getDisclosures = () => readCollection('cves');
