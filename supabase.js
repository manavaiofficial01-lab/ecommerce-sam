import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://fllsgefaviyzejkgouro.supabase.co'
const supabaseKey = "sb_publishable_oh-dIIj4Wd9skqptf8XpYw_fZbMoSL5"
export const supabase = createClient(supabaseUrl, supabaseKey);
