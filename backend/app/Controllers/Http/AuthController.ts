import type { HttpContext } from '@adonisjs/core/http'
import User from '#models/User'
import hash from '@adonisjs/core/services/hash'

export default class AuthController {
  /**
   * Inscription d'un nouvel utilisateur
   */
  async register({ request, response }: HttpContext) {
    try {
      const data = request.only(['email', 'password', 'nom', 'prenom', 'telephone', 'adresse'])

      // Vérifier si l'email existe déjà
      const existingUser = await User.findBy('email', data.email)
      if (existingUser) {
        return response.conflict({ message: 'Cet email est déjà utilisé' })
      }

      // Hasher le mot de passe
      const hashedPassword = await hash.make(data.password)

      // Créer l'utilisateur
      const user = await User.create({
        ...data,
        password: hashedPassword,
        role: 'user',
      })

      return response.created({
        message: 'Compte créé avec succès',
        user: {
          id: user.id,
          email: user.email,
          nom: user.nom,
          prenom: user.prenom,
          role: user.role,
        },
      })
    } catch (error) {
      return response.badRequest({
        message: 'Erreur lors de la création du compte',
        error: error.message,
      })
    }
  }

  /**
   * Connexion utilisateur
   */
  async login({ request, response, auth }: HttpContext) {
    try {
      const { email, password } = request.only(['email', 'password'])

      // Trouver l'utilisateur
      const user = await User.findBy('email', email)
      if (!user) {
        return response.unauthorized({ message: 'Email ou mot de passe incorrect' })
      }

      // Vérifier le mot de passe
      const isValidPassword = await user.verifyPassword(password)
      if (!isValidPassword) {
        return response.unauthorized({ message: 'Email ou mot de passe incorrect' })
      }

      // Créer session
      await auth.use('web').login(user)

      return response.ok({
        message: 'Connexion réussie',
        user: {
          id: user.id,
          email: user.email,
          nom: user.nom,
          prenom: user.prenom,
          role: user.role,
        },
      })
    } catch (error) {
      return response.badRequest({
        message: 'Erreur lors de la connexion',
        error: error.message,
      })
    }
  }

  /**
   * Déconnexion utilisateur
   */
  async logout({ response, auth }: HttpContext) {
    try {
      await auth.use('web').logout()

      return response.ok({ message: 'Déconnexion réussie' })
    } catch (error) {
      return response.badRequest({
        message: 'Erreur lors de la déconnexion',
        error: error.message,
      })
    }
  }

  /**
   * Récupérer l'utilisateur connecté
   */
  async me({ response, auth }: HttpContext) {
    try {
      const user = auth.user

      if (!user) {
        return response.unauthorized({ message: 'Non authentifié' })
      }

      return response.ok({
        user: {
          id: user.id,
          email: user.email,
          nom: user.nom,
          prenom: user.prenom,
          telephone: user.telephone,
          adresse: user.adresse,
          role: user.role,
        },
      })
    } catch (error) {
      return response.badRequest({
        message: 'Erreur lors de la récupération du profil',
        error: error.message,
      })
    }
  }
}
