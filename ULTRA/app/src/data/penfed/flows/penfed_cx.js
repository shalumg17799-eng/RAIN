// PenFed's own scripts for the shared CX persona.
import cxConfig from '@/data/financial-services/flows/cx';
import penfedCxChatFlows from '../cx/chatFlows.json';

export default { ...cxConfig, chatFlows: penfedCxChatFlows };
