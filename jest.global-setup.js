/** Runs the tests far from India, so any time that is not shown in Indian time fails them. */
module.exports = () => {
  process.env.TZ = 'America/Los_Angeles';
};
