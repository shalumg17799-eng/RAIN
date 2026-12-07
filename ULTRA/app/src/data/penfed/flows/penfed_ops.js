// PenFed's own scripts for the shared Operations persona: the base config's
// chip map and sequences over PenFed's chatFlows.
import opsConfig from '@/data/financial-services/flows/ops';
import penfedOpsChatFlows from '../chatFlows.json';

export default { ...opsConfig, chatFlows: penfedOpsChatFlows };
