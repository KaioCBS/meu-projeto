const IUserRepository = require('src/Domain/Repositories/IUserRepository');
const User = require('src/Domain/User/User');
const UserModel = require('../../Sequelize/models/user');

class SequelizeUserRepository extends IUserRepository {
  async save(user) {
    const userData = user.toObject();
    await UserModel.create(userData);
  }

  async findById(id) {
    const userModel = await UserModel.findByPk(id);
    if (!userModel) return null;

    return new User(
      userModel.name,
      userModel.email,
      userModel.password,
      userModel.id,
      true
    );
  }

  async findByEmail(email) {
    const userModel = await UserModel.findOne({ where: { email } });
    if (!userModel) return null;

    return new User(
      userModel.name,
      userModel.email,
      userModel.password,
      userModel.id,
      true
    );
  }
}

module.exports = SequelizeUserRepository;