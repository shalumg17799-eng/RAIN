// PenFed's own scripts for the shared Retention persona.
import retConfig from '@/data/financial-services/flows/retention';
import penfedRetChatFlows from '../retention/chatFlows.json';

export default { ...retConfig, chatFlows: penfedRetChatFlows };
