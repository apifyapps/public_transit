require "bundler/setup"
require "sinatra/base"
require "haml"

class Transit < Sinatra::Base
  set :root, __dir__

  configure do
    enable :sessions
  end

  get "/" do
    haml :index
  end
end
