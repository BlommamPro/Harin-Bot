import { config } from '../../../config/config.js';
import { logger } from '../../utils/logger.js';
import { startGiveawayChecker } from '../../utils/giveawayHandler.js';
import { setSupportChannel } from '../../utils/anticrash.js';
import { setSupportChannelForErrors } from '../interaction/interactionCreate.js';
import { startStatusRotation } from '../../utils/statusRotator.js';
import { postBotStats } from '../../utils/discolisting.js';
import { AutoPoster } from 'topgg-autoposter';

export default {
  name: 'clientReady',
  once: true,

  async execute(client) {
    startStatusRotation(client);

    logger.success(`${client.user.tag} está online en ${client.guilds.cache.size} servidores`);
    logger.info(`📊 ${client.users.cache.size} usuarios | ${client.channels.cache.size} canales`);

    startGiveawayChecker(client);

    if (config.supportChannelId) {
      try {
        const channel = await client.channels.fetch(config.supportChannelId);
        if (channel) {
          setSupportChannel(channel);
          setSupportChannelForErrors(channel);
          logger.success(`Canal de soporte configurado: #${channel.name}`);
        }
      } catch (err) {
        logger.warn('No pude obtener el canal de soporte:', err.message);
      }
    }

    await publicarStats(client);
    setInterval(() => publicarStats(client), 12 * 60 * 60 * 1000);

    if (process.env.TOPGG_TOKEN) {
      const poster = AutoPoster(process.env.TOPGG_TOKEN, client);
      
      poster.on('posted', (stats) => {
        logger.success(`[Top.gg] Stats publicadas: ${stats.serverCount} servidores`);
      });
      
      poster.on('error', (err) => {
        logger.error('[Top.gg] Error al publicar stats:', err.message);
      });
    } else {
      logger.warn('[Top.gg] No se encontró TOPGG_TOKEN en el .env');
    }
  },
};

async function publicarStats(client) {
  const serverCount = client.guilds.cache.size;

  let options = {};
  if (client.shard) {
    options = {
      shardCount: client.shard.count,
      shardId: client.shard.ids[0],
    };
  }

  const result = await postBotStats(serverCount, options);
  if (result) {
    logger.success(`[DiscoListing] Stats publicadas: ${result.serverCount} servidores`);
  }
}