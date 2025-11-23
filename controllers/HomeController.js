
exports.getHome = async (req, res, next) => {
  try {
    res.render('Home');
  } catch (err) {
    next(err);
  }
};