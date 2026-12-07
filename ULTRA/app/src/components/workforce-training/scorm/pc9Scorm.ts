import { KNOWLEDGE_CHECK, MODULE_LESSONS } from '@/data/corven/_shared/constants';
import { PC9_LOCKOUT_TECH, GAUGE_START_PSI } from '@/data/corven/_shared/courses/pc9LockoutTech';
import { techPackage } from '@/data/corven/_shared/training';
import { scormCourse } from './scormPackage';

/**
 * The technician course's package. Only the technician variant is authored
 * slide by slide, so it is the one that downloads; the supervisor and
 * maintenance variants exist as LMS records only.
 */
export const PC9_TECH_SCORM = {
  pkg: techPackage(),
  payload: scormCourse(PC9_LOCKOUT_TECH, MODULE_LESSONS, KNOWLEDGE_CHECK, GAUGE_START_PSI),
};
