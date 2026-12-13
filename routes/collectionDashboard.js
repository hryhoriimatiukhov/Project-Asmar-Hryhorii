module.exports = function registerDashboard(router, getConnection) {
    router.get('/dashboard', (req, res) => {
        const user = req.session.user;
        if (!user) return res.redirect('/auth/login');
        const catalogue = getConnection().prepare(`
            SELECT c.character_id, c.name, c.image_path, g.game_name,
                   u.level, u.status, u.user_id AS owner
            FROM Characters c JOIN Games g ON g.game_id = c.game_id
            LEFT JOIN Collections u ON u.character_id = c.character_id AND u.user_id = ?
            ORDER BY u.level DESC, c.name
        `).all(user.id);
        const owned = catalogue.filter(c => c.owner != null);
        const games = [...new Set(catalogue.map(c => c.game_name))].sort().map(name => ({
            name, total: catalogue.filter(c => c.game_name === name).length,
            count: owned.filter(c => c.game_name === name).length
        }));
        const stages = [...new Set(['Not Started','In Progress','Built','Maxed', ...owned.map(c => c.status)])];
        let offset = 0;
        const statuses = stages.map((name,i) => {
            const count = owned.filter(c => c.status === name).length;
            const size = owned.length ? 100 * count / owned.length : 0;
            const part = { name, count, size, offset, color: ['#818da8','#aa92ff','#53d9ce','#ffca78'][i] || '#f290ad' };
            offset += size;
            return part;
        });
        res.render('collection-dashboard', {
            user, games, statuses, total: catalogue.length, count: owned.length,
            average: owned.length ? (owned.reduce((sum,c) => sum + Number(c.level), 0) / owned.length).toFixed(1) : '—',
            ready: owned.filter(c => ['Built','Maxed'].includes(c.status)).length,
            leaders: owned.slice(0, 4)
        });
    });
};
