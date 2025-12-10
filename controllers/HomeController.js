
exports.getHome = async (req, res, next) => {
  try {
    res.render('GamesHome');
  } catch (err) {
    next(err);
  }
};